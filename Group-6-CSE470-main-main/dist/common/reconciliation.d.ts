export interface ChannelPoint {
    price: number;
    channelKind: 'online' | 'in_store';
    region: string;
}
export interface RegionGap {
    region: string;
    inStoreMedian: number | null;
    inStorePoints: number;
    onlineMedian: number | null;
    onlinePoints: number;
    gap: number | null;
    gapPct: number | null;
    cheaper: 'online' | 'in_store' | 'same' | null;
}
export declare function channelGaps(points: ChannelPoint[]): {
    onlineMedian: number | null;
    onlinePoints: number;
    regions: RegionGap[];
};
