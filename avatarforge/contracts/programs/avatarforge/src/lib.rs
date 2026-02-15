use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer, MintTo};
use anchor_spl::associated_token::AssociatedToken;
use mpl_token_metadata::ID as MetadataProgramId;

declare_id!("AvatarForgeXXXXXXXXXXXXXXXXXXXXXXXXXXX"); // Placeholder for deployment

#[program]
pub mod avatarforge {
    use super::*;

    /// Mint a new VRM avatar as an NFT (Creator Only)
    pub fn mint_avatar(ctx: Context<MintAvatar>, uri: String, name: String) -> Result<()> {
        require!(uri.len() > 0, ErrorCode::InvalidUri);
        require!(name.len() > 0, ErrorCode::InvalidName);

        // 1. Mint the NFT token (supply = 1, decimals = 0)
        token::mint_to(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                token::MintTo {
                    mint: ctx.accounts.mint.to_account_info(),
                    to: ctx.accounts.token_account.to_account_info(),
                    authority: ctx.accounts.user.to_account_info(),
                },
            ),
            1,
        )?;

        // 2. Create Metaplex Metadata
        let cpi_accounts = mpl_token_metadata::cpi::accounts::CreateMetadataAccountsV3 {
            metadata: ctx.accounts.metadata.to_account_info(),
            mint: ctx.accounts.mint.to_account_info(),
            mint_authority: ctx.accounts.user.to_account_info(),
            payer: ctx.accounts.user.to_account_info(),
            update_authority: ctx.accounts.user.to_account_info(),
            system_program: ctx.accounts.system_program.to_account_info(),
            rent: Some(ctx.accounts.rent.to_account_info()),
        };
        let cpi_ctx = CpiContext::new(ctx.accounts.metadata_program.to_account_info(), cpi_accounts);
        mpl_token_metadata::cpi::create_metadata_accounts_v3(
            cpi_ctx,
            mpl_token_metadata::instruction::CreateMetadataAccountsV3InstructionArgs {
                data: mpl_token_metadata::state::DataV2 {
                    name,
                    symbol: "AFORGE".to_string(),
                    uri,
                    seller_fee_basis_points: 500, // 5% royalty
                    creators: Some(vec![mpl_token_metadata::state::Creator {
                        address: ctx.accounts.user.key(),
                        verified: true,
                        share: 100,
                    }]),
                    collection: None,
                    uses: None,
                },
                is_mutable: true,
                collection_details: None,
            },
        )?;

        // 3. Initialize Avatar State (as a PDA for easy lookup)
        let avatar = &mut ctx.accounts.avatar;
        avatar.owner = ctx.accounts.user.key();
        avatar.mint = ctx.accounts.mint.key();
        avatar.uri = uri;
        avatar.usage_count = 0;
        avatar.lifetime_revenue = 0;
        avatar.is_fractionalized = false;
        avatar.equipped_to = None;

        Ok(())
    }

    /// Fractionalize an avatar: Locks the NFT and mints share tokens
    pub fn fractionalize_avatar(ctx: Context<FractionalizeAvatar>, total_shares: u64) -> Result<()> {
        require_eq!(ctx.accounts.avatar.owner, ctx.accounts.owner.key(), ErrorCode::NotOwner);
        require!(!ctx.accounts.avatar.is_fractionalized, ErrorCode::AlreadyFractionalized);

        // 1. Mark as fractionalized
        let avatar = &mut ctx.accounts.avatar;
        avatar.is_fractionalized = true;

        // 2. Setup Vault
        let vault = &mut ctx.accounts.vault;
        vault.avatar = avatar.key();
        vault.share_mint = ctx.accounts.share_mint.key();
        vault.total_shares = total_shares;
        vault.acc_revenue_per_share = 0;

        // 3. Mint ALL shares to the original owner
        // The owner can then sell these on the marketplace
        token::mint_to(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                token::MintTo {
                    mint: ctx.accounts.share_mint.to_account_info(),
                    to: ctx.accounts.owner_share_account.to_account_info(),
                    authority: vault.to_account_info(),
                },
                &[&[b"vault", avatar.key().as_ref(), &[ctx.bumps.vault]]],
            ),
            total_shares,
        )?;

        Ok(())
    }

    /// Claim proportional revenue from the vault
    pub fn claim_revenue(ctx: Context<ClaimRevenue>) -> Result<()> {
        let vault = &ctx.accounts.vault;
        let claim_status = &mut ctx.accounts.claim_status;
        
        // Calculate pending yield
        let shares = ctx.accounts.owner_share_account.amount;
        let pending_amount = (shares as u128)
            .checked_mul((vault.acc_revenue_per_share as u128).checked_sub(claim_status.last_acc_revenue_per_share as u128).unwrap_or(0))
            .and_then(|v| v.checked_div(1_000_000_000)) // Scaled for precision
            .ok_or(ErrorCode::Overflow)? as u64;

        require!(pending_amount > 0, ErrorCode::NoYieldToClaim);

        // Transfer SOL from vault to user
        **vault.to_account_info().try_borrow_mut_lamports()? -= pending_amount;
        **ctx.accounts.user.try_borrow_mut_lamports()? += pending_amount;

        claim_status.last_acc_revenue_per_share = vault.acc_revenue_per_share;

        Ok(())
    }

    /// Process interaction (Rental/Usage) and route revenue to owners
    pub fn process_interaction(ctx: Context<ProcessInteraction>, amount: u64) -> Result<()> {
        require!(amount > 0, ErrorCode::InvalidAmount);

        let platform_fee = amount / 10;
        let owner_revenue = amount - platform_fee;

        // 1. Pay Platform
        anchor_lang::solana_program::program::invoke(
            &anchor_lang::solana_program::system_instruction::transfer(
                &ctx.accounts.payer.key(),
                &ctx.accounts.platform_treasury.key(),
                platform_fee,
            ),
            &[
                ctx.accounts.payer.to_account_info(),
                ctx.accounts.platform_treasury.to_account_info(),
                ctx.accounts.system_program.to_account_info(),
            ],
        )?;

        // 2. Route to Vault if fractionalized, otherwise direct to owner
        if ctx.accounts.avatar.is_fractionalized {
            let vault = &mut ctx.accounts.vault;
            
            // Send lamports to vault PDA
            anchor_lang::solana_program::program::invoke(
                &anchor_lang::solana_program::system_instruction::transfer(
                    &ctx.accounts.payer.key(),
                    &vault.key(),
                    owner_revenue,
                ),
                &[
                    ctx.accounts.payer.to_account_info(),
                    vault.to_account_info(),
                    ctx.accounts.system_program.to_account_info(),
                ],
            )?;

            // Update cumulative revenue per share (scaled by 1e9)
            let incremental_revenue = (owner_revenue as u128)
                .checked_mul(1_000_000_000)
                .and_then(|v| v.checked_div(vault.total_shares as u128))
                .ok_or(ErrorCode::Overflow)? as u64;
            
            vault.acc_revenue_per_share = vault.acc_revenue_per_share.checked_add(incremental_revenue).ok_or(ErrorCode::Overflow)?;
        } else {
            anchor_lang::solana_program::program::invoke(
                &anchor_lang::solana_program::system_instruction::transfer(
                    &ctx.accounts.payer.key(),
                    &ctx.accounts.avatar_owner.key(),
                    owner_revenue,
                ),
                &[
                    ctx.accounts.payer.to_account_info(),
                    ctx.accounts.avatar_owner.to_account_info(),
                    ctx.accounts.system_program.to_account_info(),
                ],
            )?;
        }

        ctx.accounts.avatar.lifetime_revenue += amount;
        Ok(())
    }

    /// Equip/Update site link (requires 5% ownership if fractionalized)
    pub fn equip_avatar(ctx: Context<EquipAvatar>, site_id: Option<String>) -> Result<()> {
        if ctx.accounts.avatar.is_fractionalized {
            let shares = ctx.accounts.user_share_account.amount;
            let total = ctx.accounts.vault.total_shares;
            // Governance Check: 5% minimum (shares / total >= 0.05 => shares * 100 >= total * 5)
            require!(shares.checked_mul(100).unwrap() >= total.checked_mul(5).unwrap(), ErrorCode::InsufficientGovernancePower);
        } else {
            require_eq!(ctx.accounts.avatar.owner, ctx.accounts.user.key(), ErrorCode::NotOwner);
        }
        
        ctx.accounts.avatar.equipped_to = site_id;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct MintAvatar<'info> {
    #[account(
        init, 
        payer = user, 
        space = 8 + Avatar::LEN,
        seeds = [b"avatar", mint.key().as_ref()],
        bump
    )]
    pub avatar: Account<'info, Avatar>,
    #[account(init, payer = user, mint::decimals = 0, mint::authority = user)]
    pub mint: Account<'info, Mint>,
    #[account(init, payer = user, associated_token::mint = mint, associated_token::authority = user)]
    pub token_account: Account<'info, TokenAccount>,
    #[account(mut)]
    pub metadata: UncheckedAccount<'info>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub metadata_program: Program<'info, MetadataProgramId>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct FractionalizeAvatar<'info> {
    #[account(mut)]
    pub avatar: Account<'info, Avatar>,
    #[account(init, payer = owner, space = 8 + FractionalVault::LEN, seeds = [b"vault", avatar.key().as_ref()], bump)]
    pub vault: Account<'info, FractionalVault>,
    #[account(init, payer = owner, mint::decimals = 0, mint::authority = vault)]
    pub share_mint: Account<'info, Mint>,
    #[account(init, payer = owner, associated_token::mint = share_mint, associated_token::authority = owner)]
    pub owner_share_account: Account<'info, TokenAccount>,
    #[account(mut)]
    pub owner: Signer<'info>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct ClaimRevenue<'info> {
    #[account(mut)]
    pub vault: Account<'info, FractionalVault>,
    #[account(init_if_needed, payer = user, space = 8 + ClaimStatus::LEN, seeds = [b"claim", user.key().as_ref(), vault.key().as_ref()], bump)]
    pub claim_status: Account<'info, ClaimStatus>,
    pub owner_share_account: Account<'info, TokenAccount>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ProcessInteraction<'info> {
    #[account(mut)]
    pub avatar: Account<'info, Avatar>,
    #[account(mut)]
    pub vault: Account<'info, FractionalVault>,
    #[account(mut)]
    pub payer: Signer<'info>,
    /// CHECK: Target owner
    #[account(mut)]
    pub avatar_owner: AccountInfo<'info>,
    /// CHECK: Global treasury
    #[account(mut)]
    pub platform_treasury: AccountInfo<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct EquipAvatar<'info> {
    pub avatar: Account<'info, Avatar>,
    pub vault: Account<'info, FractionalVault>,
    pub user_share_account: Account<'info, TokenAccount>,
    pub user: Signer<'info>,
}

#[account]
pub struct Avatar {
    pub owner: Pubkey,
    pub mint: Pubkey,
    pub uri: String,
    pub usage_count: u64,
    pub lifetime_revenue: u64,
    pub is_fractionalized: bool,
    pub equipped_to: Option<String>,
}

impl Avatar {
    pub const LEN: usize = 32 + 32 + 200 + 8 + 8 + 1 + (1 + 100);
}

#[account]
pub struct FractionalVault {
    pub avatar: Pubkey,
    pub share_mint: Pubkey,
    pub total_shares: u64,
    pub acc_revenue_per_share: u64,
}

impl FractionalVault {
    pub const LEN: usize = 32 + 32 + 8 + 8;
}

#[account]
pub struct ClaimStatus {
    pub last_acc_revenue_per_share: u64,
}

impl ClaimStatus {
    pub const LEN: usize = 8;
}

#[error_code]
pub enum ErrorCode {
    #[msg("Invalid URI")]
    InvalidUri,
    #[msg("Invalid name")]
    InvalidName,
    #[msg("Not the owner")]
    NotOwner,
    #[msg("Already fractionalized")]
    AlreadyFractionalized,
    #[msg("Overflow")]
    Overflow,
    #[msg("No yield to claim")]
    NoYieldToClaim,
    #[msg("Invalid amount")]
    InvalidAmount,
    #[msg("Insufficient governance power (5% minimum shares required)")]
    InsufficientGovernancePower,
}
