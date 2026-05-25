import React from "react";

const reviews = [
  { id: 1, name: "John Doe", review: "Amazing course!" },
  { id: 2, name: "Jane Smith", review: "Learned a lot!" },
  { id: 3, name: "Alice Johnson", review: "Highly recommend!" },
];

const ReviewSlider = () => {
  // Clone slides for smooth infinite scroll
  const loopReviews = [...reviews, ...reviews];

  return (
    <div className="w-full overflow-hidden relative py-8">
      <div className="flex animate-marquee">
        {loopReviews.map((review, index) => (
          <div
            key={index}
            className="flex-shrink-0 w-full md:w-1/2 lg:w-1/3 p-4"
          >
            <div className="flex flex-col items-center justify-center p-6 bg-richblack-700 rounded-lg h-full">
              <p className="text-white text-lg mb-2">"{review.review}"</p>
              <span className="text-yellow-50 font-semibold">
                {review.name}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* No buttons needed for video-style autoplay */}
    </div>
  );
};

export default ReviewSlider;
