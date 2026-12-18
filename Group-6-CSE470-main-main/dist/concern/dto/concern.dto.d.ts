export declare const concernTypes: readonly ["misleading price", "fake discount", "product issue"];
export declare class CreateConcernDto {
    productId: number;
    type: (typeof concernTypes)[number];
    message: string;
}
export declare class ConcernReplyDto {
    body: string;
}
export declare class RateConcernDto {
    rating: number;
}
