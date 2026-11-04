import * as React from "react";
import { Rating } from "../reui/rating";
import { Progress } from "../ui/progress";
import { Separator } from "../ui/separator";

export interface ReviewDistribution {
  star: number;
  count: number;
  percentage: number;
}

export interface RatingSummaryData {
  averageRating: number;
  totalReviews: number;
  distribution: ReviewDistribution[];
}

export interface RatingWithSummaryProps {
  data: RatingSummaryData;
  onWriteReviewClick?: () => void;
  className?: string;
}

export const RatingWithReviewSummary: React.FC<RatingWithSummaryProps> = ({
  data,
  onWriteReviewClick,
  className = "",
}) => {
  const { averageRating, totalReviews, distribution } = data;

  return (
    <div
      className={`rounded-2xl border border-[#00f0ff]/20 bg-[#0d1a16]/90 p-6 md:p-8 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.6)] ${className}`}
    >
      <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00f0ff]/30 bg-[#00f0ff]/10 px-3 py-1 text-xs font-semibold tracking-wider uppercase text-[#00f0ff]">
          Verified Ratings
        </span>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="font-heading text-5xl md:text-6xl font-bold tracking-tight text-white">
            {totalReviews > 0 ? averageRating.toFixed(1) : "0.0"}
          </span>
          <span className="text-xl text-white/50">/ 5.0</span>
        </div>

        <div className="mt-2">
          <Rating value={Math.round(averageRating)} readOnly size="md" />
        </div>

        <p className="mt-1 text-sm text-white/60">
          Based on{" "}
          <span className="font-medium text-white">{totalReviews}</span> genuine
          client experiences
        </p>
      </div>

      <Separator className="my-6 bg-white/10" />

      {/* 5-Star to 1-Star Distribution Breakdown */}
      <div className="space-y-3">
        {distribution.map((item) => (
          <div key={item.star} className="flex items-center gap-3 text-sm">
            <span className="w-12 font-medium text-white/80">
              {item.star} Star
            </span>
            <div className="flex-1">
              <Progress value={item.percentage} max={100} />
            </div>
            <span className="w-10 text-right text-xs font-mono text-white/60">
              {item.count}
            </span>
          </div>
        ))}
      </div>

      {onWriteReviewClick && (
        <button
          type="button"
          onClick={onWriteReviewClick}
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#00f0ff] bg-[#00f0ff]/10 px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-[#00f0ff] shadow-[0_0_20px_rgba(0,240,255,0.2)] transition-all duration-300 hover:bg-[#00f0ff] hover:text-[#05100c] hover:shadow-[0_0_30px_rgba(0,240,255,0.5)] active:scale-98"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
            />
          </svg>
          Write a Review
        </button>
      )}
    </div>
  );
};

export default RatingWithReviewSummary;
