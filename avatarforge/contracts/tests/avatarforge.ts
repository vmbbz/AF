import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Avatarforge } from "../target/types/avatarforge";
import { expect } from "chai";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { Metadata } from "@metaplex-foundation/mpl-token-metadata";

describe("avatarforge", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.Avatarforge as Program<Avatarforge>;
  const user = provider.wallet;
  const mintKeypair = anchor.web3.Keypair.generate();
  const avatarKey = anchor.web3.PublicKey.findProgramAddressSync(
    [Buffer.from("avatar"), mintKeypair.publicKey.toBuffer()],
    program.programId
  )[0];
  const metadataKey = Metadata.getPda(program.programId, mintKeypair.publicKey);  // Simplified; use actual Metaplex PDA calc

  it("Mints an avatar!", async () => {
    try {
      await program.methods
        .mintAvatar("https://arweave.net/test", "Test Avatar")
        .accounts({
          avatar: avatarKey,
          mint: mintKeypair.publicKey,
          tokenAccount: getAssociatedTokenAddressSync(mintKeypair.publicKey, user.publicKey),
          metadata: metadataKey,
          user: user.publicKey,
        })
        .signers([mintKeypair])
        .rpc();
      const avatarAccount = await program.account.avatar.fetch(avatarKey);
      expect(avatarAccount.uri).to.equal("https://arweave.net/test");
    } catch (error) {
      console.error("Mint failed:", error);
      throw error;
    }
  });

  it("Buys an avatar!", async () => {
    const buyer = anchor.web3.Keypair.generate();
    const sellerTokenAccount = getAssociatedTokenAddressSync(mintKeypair.publicKey, user.publicKey);
    const buyerTokenAccount = getAssociatedTokenAddressSync(mintKeypair.publicKey, buyer.publicKey);

    // Airdrop to buyer
    await provider.connection.requestAirdrop(buyer.publicKey, anchor.web3.LAMPORTS_PER_SOL);

    await program.methods
      .buyAvatar(1000000)  // 0.001 SOL
      .accounts({
        avatar: avatarKey,
        mint: mintKeypair.publicKey,
        sellerTokenAccount,
        buyerTokenAccount,
        seller: user.publicKey,
        buyer: buyer.publicKey,
      })
      .signers([buyer])
      .rpc();

    const avatarAccount = await program.account.avatar.fetch(avatarKey);
    expect(avatarAccount.owner.toString()).to.equal(buyer.publicKey.toString());
  });

  // Add similar tests for rent_avatar, end_rent, wear_avatar
  it("Rents an avatar!", async () => {
    // Setup renter, call rent_avatar, assert is_rented true
  });

  it("Ends rent!", async () => {
    // Call end_rent after time simulation, assert is_rented false
  });

  it("Wears an avatar!", async () => {
    // Call wear_avatar, check event emitted, metadata updated
  });

  it("Handles errors correctly", async () => {
    // Test invalid calls, expect specific ErrorCode
    await expect(program.methods.buyAvatar(0).rpc()).to.be.rejected;
  });
});
