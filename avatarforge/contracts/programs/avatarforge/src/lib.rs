use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};
use mpl_token_metadata::ID as MetadataProgramId;

declare_id!("11111111111111111111111111111111");  // Temporary placeholder

#[program]
pub mod avatarforge {
    use super::*;

    // Mint a new VRM avatar as an NFT (Creator Only)
    #[derive(Accounts)]
    #[instruction(uri: String, name: String)]
    pub struct MintAvatar<'info> {
        #[account(init, payer = user, space = Avatar::LEN)]
        pub avatar: Account<'info, Avatar>,
        #[account(init, payer = user, mint::decimals = 0, mint::authority = user)]
        pub mint: Account<'info, Mint>,
        #[account(init, payer = user, associated_token::mint = mint, associated_token::authority = user)]
        pub token_account: Account<'info, TokenAccount>,
        #[account(mut)]
        pub metadata: UncheckedAccount<'info>,
        #[account(mut)]
        pub user: Signer<'info>, // Should verify this is the collection creator
        pub token_program: Program<'info, Token>,
        pub associated_token_program: Program<'info, AssociatedToken>,
        pub metadata_program: Program<'info, MetadataProgramId>,
        pub system_program: Program<'info, System>,
        pub rent: Sysvar<'info, Rent>,
    }

    pub fn mint_avatar(ctx: Context<MintAvatar>, uri: String, name: String) -> Result<()> {
        require!(uri.len() > 0, ErrorCode::InvalidUri);
        require!(name.len() > 0, ErrorCode::InvalidName);

        // Mint the NFT token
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

        // Create metadata using Metaplex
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
                    symbol: "AVTR".to_string(),
                    uri,
                    seller_fee_basis_points: 500,  // 5% royalty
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

        // Set avatar data
        let avatar = &mut ctx.accounts.avatar;
        avatar.owner = *ctx.accounts.user.key;
        avatar.uri = uri;
        avatar.is_rented = false;
        avatar.rental_end = 0;
        avatar.usage_count = 0;
        avatar.lifetime_revenue = 0;
        avatar.is_fractionalized = false;

        Ok(())
    }

    // Fractionalize an avatar
    #[derive(Accounts)]
    pub struct FractionalizeAvatar<'info> {
        #[account(mut)]
        pub avatar: Account<'info, Avatar>,
        #[account(init, payer = owner, space = FractionalVault::LEN)]
        pub vault: Account<'info, FractionalVault>,
        #[account(init, payer = owner, mint::decimals = 9, mint::authority = vault)]
        pub share_mint: Account<'info, Mint>,
        #[account(mut)]
        pub owner: Signer<'info>,
        pub token_program: Program<'info, Token>,
        pub system_program: Program<'info, System>,
        pub rent: Sysvar<'info, Rent>,
    }

    pub fn fractionalize_avatar(ctx: Context<FractionalizeAvatar>, total_shares: u64) -> Result<()> {
        require_eq!(ctx.accounts.avatar.owner, *ctx.accounts.owner.key, ErrorCode::NotOwner);
        require!(!ctx.accounts.avatar.is_fractionalized, ErrorCode::AlreadyFractionalized);

        let avatar = &mut ctx.accounts.avatar;
        avatar.is_fractionalized = true;
        
        let vault = &mut ctx.accounts.vault;
        vault.avatar = avatar.key();
        vault.share_mint = ctx.accounts.share_mint.key();
        vault.total_shares = total_shares;
        vault.outstanding_shares = total_shares;

        // Mint initial shares to owner (simplified for now)
        // In a real scenario, shares might be sold via a curve or fixed price
        Ok(())
    }

    // Wear avatar (update metadata, emit event)
    #[derive(Accounts)]
    pub struct WearAvatar<'info> {
        #[account(mut)]
        pub avatar: Account<'info, Avatar>,
        #[account(mut)]
        pub metadata: UncheckedAccount<'info>,
        pub wearer: Signer<'info>,
        pub metadata_program: Program<'info, MetadataProgramId>,
    }

    pub fn wear_avatar(ctx: Context<WearAvatar>, new_uri: Option<String>) -> Result<()> {
        require_eq!(ctx.accounts.avatar.owner, *ctx.accounts.wearer.key, ErrorCode::NotOwner);

        // Increment usage count
        ctx.accounts.avatar.usage_count = ctx.accounts.avatar.usage_count.checked_add(1).ok_or(ErrorCode::Overflow)?;

        // Update metadata if new URI provided
        if let Some(uri) = new_uri {
            let cpi_accounts = mpl_token_metadata::cpi::accounts::UpdateMetadataAccountsV2 {
                metadata: ctx.accounts.metadata.to_account_info(),
                update_authority: ctx.accounts.wearer.to_account_info(),
            };
            let cpi_ctx = CpiContext::new(ctx.accounts.metadata_program.to_account_info(), cpi_accounts);
            mpl_token_metadata::cpi::update_metadata_accounts_v2(
                cpi_ctx,
                mpl_token_metadata::instruction::UpdateMetadataAccountsV2InstructionArgs {
                    data: Some(mpl_token_metadata::state::DataV2 {
                        uri,
                        ..Default::default()
                    }),
                    new_update_authority: None,
                    primary_sale_happened: None,
                    is_mutable: None,
                },
            )?;
            ctx.accounts.avatar.uri = uri;
        }

        emit!(WearEvent {
            avatar_id: ctx.accounts.avatar.key(),
            wearer: *ctx.accounts.wearer.key,
            usage_count: ctx.accounts.avatar.usage_count,
        });

        Ok(())
    }

    // Process interaction fee (robust revenue tracking)
    #[derive(Accounts)]
    pub struct ProcessInteraction<'info> {
        #[account(mut)]
        pub avatar: Account<'info, Avatar>,
        #[account(mut)]
        pub payer: Signer<'info>,
        #[account(mut)]
        pub artist: AccountInfo<'info>,
        #[account(mut)]
        pub platform_treasury: AccountInfo<'info>,
        pub system_program: Program<'info, System>,
    }

    pub fn process_interaction(ctx: Context<ProcessInteraction>, amount: u64) -> Result<()> {
        require!(amount > 0, ErrorCode::InvalidAmount);

        // Split: 90% Artist, 10% Platform (Simplified)
        let platform_fee = amount.checked_div(10).ok_or(ErrorCode::Overflow)?;
        let artist_payout = amount.checked_sub(platform_fee).ok_or(ErrorCode::Overflow)?;

        // Payout Platform
        system_program::transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                system_program::Transfer {
                    from: ctx.accounts.payer.to_account_info(),
                    to: ctx.accounts.platform_treasury.to_account_info(),
                },
            ),
            platform_fee,
        )?;

        // Payout Artist
        system_program::transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                system_program::Transfer {
                    from: ctx.accounts.payer.to_account_info(),
                    to: ctx.accounts.artist.to_account_info(),
                },
            ),
            artist_payout,
        )?;

        // Update tracking
        ctx.accounts.avatar.lifetime_revenue = ctx.accounts.avatar.lifetime_revenue.checked_add(amount).ok_or(ErrorCode::Overflow)?;

        Ok(())
    }
}

#[account]
pub struct Avatar {
    pub owner: Pubkey,
    pub uri: String,
    pub is_rented: bool,
    pub rental_end: i64,
    pub renter: Option<Pubkey>,
    pub usage_count: u64,
    pub lifetime_revenue: u64,
    pub is_fractionalized: bool,
}

impl Avatar {
    pub const LEN: usize = 8 + 32 + 4 + 200 + 1 + 8 + 1 + 32 + 8 + 8 + 1;
}

#[account]
pub struct FractionalVault {
    pub avatar: Pubkey,
    pub share_mint: Pubkey,
    pub total_shares: u64,
    pub outstanding_shares: u64,
}

impl FractionalVault {
    pub const LEN: usize = 8 + 32 + 32 + 8 + 8;
}

#[event]
pub struct WearEvent {
    pub avatar_id: Pubkey,
    pub wearer: Pubkey,
    pub usage_count: u64,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Invalid URI")]
    InvalidUri,
    #[msg("Invalid name")]
    InvalidName,
    #[msg("Invalid price")]
    InvalidPrice,
    #[msg("Not the owner")]
    NotOwner,
    #[msg("Already rented")]
    AlreadyRented,
    #[msg("Not rented")]
    NotRented,
    #[msg("Rental not expired")]
    RentalNotExpired,
    #[msg("Invalid duration")]
    InvalidDuration,
    #[msg("Arithmetic overflow")]
    Overflow,
    #[msg("Already fractionalized")]
    AlreadyFractionalized,
    #[msg("Invalid amount")]
    InvalidAmount,
}

#[derive(Accounts)]
pub struct Initialize {}  // If needed for program init
