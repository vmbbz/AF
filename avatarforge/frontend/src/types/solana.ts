import { PublicKey } from '@solana/web3.js';
import * as borsh from '@project-serum/borsh';

export interface AvatarAccount {
    owner: PublicKey;
    uri: string;
    usageCount: number;
    lifetimeRevenue: number;
    isFractionalized: boolean;
    equippedTo: string | null;
    publicKey: PublicKey;
}

declare global {
    interface Window {
        solana: any;
    }
}

export const AVATAR_SCHEMA = borsh.struct([
    borsh.u64('discriminator'),
    borsh.publicKey('owner'),
    borsh.str('uri'),
    borsh.u64('usageCount'),
    borsh.u64('lifetimeRevenue'),
    borsh.bool('isFractionalized'),
    borsh.option(borsh.str(), 'equippedTo'),
]);
