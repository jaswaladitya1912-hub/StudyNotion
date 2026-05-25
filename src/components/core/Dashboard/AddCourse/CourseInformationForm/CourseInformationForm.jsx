import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { fetchCourseCategories } from "../../../../../services/operations/courseDetailsAPI";
import { HiOutlineCurrencyRupee } from "react-icons/hi";
import RequirementField from "./RequirementField"; // corrected spelling
import { ChipInput } from "../CourseInformation/ChipInput";
import Upload from "./Upload";

const CourseInformationForm = ({ onSubmitForm }) => {
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm();

  const { course, editCourse } = useSelector((state) => state.course);

  const [loading, setLoading] = useState(false);
  const [courseCategories, setCourseCategories] = useState([]);

  // Fetch categories and set default values if editing
  useEffect(() => {
    const getCategories = async () => {
      setLoading(true);
      const categories = await fetchCourseCategories();
      if (categories.length > 0) {
        setCourseCategories(categories);
      }
      setLoading(false);
    };

    if (editCourse && course) {
      setValue("courseTitle", course.courseName || "");
      setValue("courseShortDesc", course.courseDescription || "");
      setValue("coursePrice", course.price || 0);
      setValue("courseTags", course.tag || []);
      setValue("courseBenefits", course.whatYouWillLearn || "");
      setValue("courseCategory", course.category?._id || "");
      setValue("courseRequirements", course.instructions || []);
      setValue("courseImage", course.thumbnail || null);
    }

    getCategories();
  }, [course, editCourse, setValue]);

  const onSubmit = async (data) => {
    // Prepare FormData to send to backend
    const formData = new FormData();
    formData.append("courseName", data.courseTitle);
    formData.append("courseDescription", data.courseShortDesc);
    formData.append("price", data.coursePrice);
    formData.append("tag", JSON.stringify(data.courseTags || []));
    formData.append("whatYouWillLearn", data.courseBenefits);
    formData.append("category", data.courseCategory);
    formData.append("instructions", JSON.stringify(data.courseRequirements || []));
    if (data.courseImage) formData.append("thumbnailImage", data.courseImage);

    // Pass FormData to parent handler or API call
    if (onSubmitForm) onSubmitForm(formData);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-md border border-richblack-700 bg-richblack-800 p-6 space-y-8"
    >
      {/* Course Title */}
      <div>
        <label htmlFor="courseTitle">
          Course Title <sup>*</sup>
        </label>
        <input
          id="courseTitle"
          placeholder="Enter Course Title"
          {...register("courseTitle", { required: true })}
          className="w-full"
        />
        {errors.courseTitle && <span className="text-pink-200">Course Title is required</span>}
      </div>

      {/* Short Description */}
      <div>
        <label htmlFor="courseShortDesc">
          Course Short Description <sup>*</sup>
        </label>
        <textarea
          id="courseShortDesc"
          placeholder="Enter Description"
          {...register("courseShortDesc", { required: true })}
          className="min-h-[140px] w-full"
        />
        {errors.courseShortDesc && <span className="text-pink-200">Description is required</span>}
      </div>

      {/* Price */}
      <div className="relative">
        <label htmlFor="coursePrice">
          Course Price <sup>*</sup>
        </label>
        <input
          id="coursePrice"
          type="number"
          placeholder="Enter Price"
          {...register("coursePrice", { required: true, valueAsNumber: true })}
          className="w-full pl-8"
        />
        <HiOutlineCurrencyRupee className="absolute top-1/2 left-2 -translate-y-1/2 text-richblack-400" />
        {errors.coursePrice && <span className="text-pink-200">Price is required</span>}
      </div>

      {/* Category */}
      <div>
        <label htmlFor="courseCategory">
          Course Category <sup>*</sup>
        </label>
        <select
          defaultValue=""
          id="courseCategory"
          {...register("courseCategory", { required: true })}
          className="w-full"
        >
          <option value="" disabled>
            Choose a Category
          </option>
          {!loading &&
            courseCategories.map((category, index) => (
              <option key={index} value={category?._id}>
                {category?.name}
              </option>
            ))}
        </select>
        {errors.courseCategory && <span className="text-pink-200">Category is required</span>}
      </div>

      {/* Tags */}
      <ChipInput
        label="Tags"
        name="courseTags"
        placeholder="Enter tags and press Enter"
        register={register}
        errors={errors}
        setValue={setValue}
        getValues={getValues}
      />

      {/* Thumbnail Upload */}
      <Upload
        name="courseImage"
        label="Course Thumbnail"
        register={register}
        setValue={setValue}
        errors={errors}
        viewData={editCourse ? course?.thumbnail : null}
      />

      {/* Benefits */}
      <div>
        <label htmlFor="courseBenefits">
          Benefits of the Course <sup>*</sup>
        </label>
        <textarea
          id="courseBenefits"
          placeholder="Enter benefits"
          {...register("courseBenefits", { required: true })}
          className="min-h-[130px] w-full"
        />
        {errors.courseBenefits && <span className="text-pink-200">Benefits are required</span>}
      </div>

      {/* Requirements */}
      <RequirementField
        name="courseRequirements"
        label="Requirements/Instructions"
        register={register}
        setValue={setValue}
        errors={errors}
        getValues={getValues}
      />

      {/* Submit */}
      <button type="submit" className="bg-yellow-50 px-5 py-2 rounded-md">
        Next
      </button>
    </form>
  );
};

export default CourseInformationForm;
