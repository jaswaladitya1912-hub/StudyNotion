const Course = require("../models/Course")
const Category = require("../models/Category")
const Section = require("../models/Section")
const SubSection = require("../models/Subsection")
const User = require("../models/User")
const CourseProgress = require("../models/CourseProgress")

const { uploadImageToCloudinary } = require("../utils/imageUploader")
const { convertSecondsToDuration } = require("../utils/secToDuration")

// ======================= CREATE COURSE =======================
exports.createCourse = async (req, res) => {
  try {
    const userId = req.user.id

    let {
      courseName,
      courseDescription,
      whatYouWillLearn,
      price,
      tag: _tag,
      category,
      status,
      instructions: _instructions,
    } = req.body

    const thumbnail = req.files.thumbnailImage

    const tag = JSON.parse(_tag)
    const instructions = JSON.parse(_instructions)

    if (
      !courseName ||
      !courseDescription ||
      !whatYouWillLearn ||
      !price ||
      !tag.length ||
      !thumbnail ||
      !category ||
      !instructions.length
    ) {
      return res.status(400).json({
        success: false,
        message: "All Fields are Mandatory",
      })
    }

    if (!status || status === undefined) {
      status = "Draft"
    }

    // Instructor Check
    const instructorDetails = await User.findById(userId)

    if (!instructorDetails) {
      return res.status(404).json({
        success: false,
        message: "Instructor Details Not Found",
      })
    }

    // Category Check
    const categoryDetails = await Category.findById(category)

    if (!categoryDetails) {
      return res.status(404).json({
        success: false,
        message: "Category Details Not Found",
      })
    }

    // Upload Thumbnail
    const thumbnailImage = await uploadImageToCloudinary(
      thumbnail,
      process.env.FOLDER_NAME
    )

    // Create Course
    const newCourse = await Course.create({
      courseName,
      courseDescription,
      instructor: instructorDetails._id,
      whatYouWillLearn,
      price,
      tag,
      category: categoryDetails._id,
      thumbnail: thumbnailImage.secure_url,
      status,
      instructions,
    })

    // Add Course to Instructor
    await User.findByIdAndUpdate(
      instructorDetails._id,
      {
        $push: {
          courses: newCourse._id,
        },
      },
      { new: true }
    )

    // Add Course to Category
    await Category.findByIdAndUpdate(
      category,
      {
        $push: {
          courses: newCourse._id,
        },
      },
      { new: true }
    )

    return res.status(200).json({
      success: true,
      data: newCourse,
      message: "Course Created Successfully",
    })
  } catch (error) {
    console.log(error)

    return res.status(500).json({
      success: false,
      message: "Failed To Create Course",
      error: error.message,
    })
  }
}

// ======================= EDIT COURSE =======================
exports.editCourse = async (req, res) => {
  try {
    const { courseId } = req.body

    const updates = req.body

    const course = await Course.findById(courseId)

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      })
    }

    // Thumbnail Update
    if (req.files && req.files.thumbnailImage) {
      const thumbnail = req.files.thumbnailImage

      const thumbnailImage = await uploadImageToCloudinary(
        thumbnail,
        process.env.FOLDER_NAME
      )

      course.thumbnail = thumbnailImage.secure_url
    }

    // Update Fields
    for (const key in updates) {
      if (updates.hasOwnProperty(key)) {
        if (key === "tag" || key === "instructions") {
          course[key] = JSON.parse(updates[key])
        } else {
          course[key] = updates[key]
        }
      }
    }

    await course.save()

    const updatedCourse = await Course.findById(courseId)
      .populate({
        path: "instructor",
        populate: {
          path: "additionalDetails",
        },
      })
      .populate("category")
      .populate("ratingAndReviews")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })

    return res.status(200).json({
      success: true,
      message: "Course Updated Successfully",
      data: updatedCourse,
    })
  } catch (error) {
    console.log(error)

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    })
  }
}

// ======================= GET ALL COURSES =======================
exports.getAllCourses = async (req, res) => {
  try {
    const allCourses = await Course.find(
      { status: "Published" },
      {
        courseName: true,
        price: true,
        thumbnail: true,
        instructor: true,
        ratingAndReviews: true,
        studentsEnrolled: true,
      }
    ).populate("instructor")

    return res.status(200).json({
      success: true,
      data: allCourses,
    })
  } catch (error) {
    console.log(error)

    return res.status(500).json({
      success: false,
      message: "Can't Fetch Course Data",
      error: error.message,
    })
  }
}

// ======================= GET COURSE DETAILS =======================
exports.getCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.body

    const courseDetails = await Course.findById(courseId)
      .populate({
        path: "instructor",
        populate: {
          path: "additionalDetails",
        },
      })
      .populate("category")
      .populate("ratingAndReviews")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
          select: "-videoUrl",
        },
      })

    if (!courseDetails) {
      return res.status(404).json({
        success: false,
        message: `Could not find course with id: ${courseId}`,
      })
    }

    // Calculate Total Duration
    let totalDurationInSeconds = 0

    courseDetails.courseContent.forEach((section) => {
      section.subSection.forEach((subSection) => {
        totalDurationInSeconds += Number(subSection.timeDuration) || 0
      })
    })

    const totalDuration =
      convertSecondsToDuration(totalDurationInSeconds)

    return res.status(200).json({
      success: true,
      data: {
        courseDetails,
        totalDuration,
      },
    })
  } catch (error) {
    console.log(error)

    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// ======================= GET FULL COURSE DETAILS =======================
exports.getFullCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.body

    const userId = req.user.id

    const courseDetails = await Course.findById(courseId)
      .populate({
        path: "instructor",
        populate: {
          path: "additionalDetails",
        },
      })
      .populate("category")
      .populate("ratingAndReviews")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })

    if (!courseDetails) {
      return res.status(404).json({
        success: false,
        message: `Could not find course with id: ${courseId}`,
      })
    }

    const courseProgressCount = await CourseProgress.findOne({
      courseID: courseId,
      userId: userId,
    })

    // Calculate Total Duration
    let totalDurationInSeconds = 0

    courseDetails.courseContent.forEach((section) => {
      section.subSection.forEach((subSection) => {
        totalDurationInSeconds += Number(subSection.timeDuration) || 0
      })
    })

    const totalDuration =
      convertSecondsToDuration(totalDurationInSeconds)

    return res.status(200).json({
      success: true,
      data: {
        courseDetails,
        totalDuration,
        completedVideos:
          courseProgressCount?.completedVideos || [],
      },
    })
  } catch (error) {
    console.log(error)

    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// ======================= GET INSTRUCTOR COURSES =======================
exports.getInstructorCourses = async (req, res) => {
  try {
    const instructorId = req.user.id

    const instructorCourses = await Course.find({
      instructor: instructorId,
    })
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })
      .sort({ createdAt: -1 })

    // Add Total Duration in Each Course
    const coursesWithDuration = instructorCourses.map((course) => {
      let totalDurationInSeconds = 0

      course.courseContent.forEach((section) => {
        section.subSection.forEach((subSection) => {
          totalDurationInSeconds +=
            Number(subSection.timeDuration) || 0
        })
      })

      return {
        ...course.toObject(),
        totalDuration:
          convertSecondsToDuration(totalDurationInSeconds),
      }
    })

    return res.status(200).json({
      success: true,
      data: coursesWithDuration,
    })
  } catch (error) {
    console.log(error)

    return res.status(500).json({
      success: false,
      message: "Failed To Retrieve Instructor Courses",
      error: error.message,
    })
  }
}

// ======================= DELETE COURSE =======================
exports.deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.body

    const course = await Course.findById(courseId)

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      })
    }

    // Remove Course From Students
    const studentsEnrolled = course.studentsEnrolled

    for (const studentId of studentsEnrolled) {
      await User.findByIdAndUpdate(studentId, {
        $pull: { courses: courseId },
      })
    }

    // Delete Sections & SubSections
    for (const sectionId of course.courseContent) {
      const section = await Section.findById(sectionId)

      if (section) {
        for (const subSectionId of section.subSection) {
          await SubSection.findByIdAndDelete(subSectionId)
        }
      }

      await Section.findByIdAndDelete(sectionId)
    }

    // Delete Course
    await Course.findByIdAndDelete(courseId)

    return res.status(200).json({
      success: true,
      message: "Course Deleted Successfully",
    })
  } catch (error) {
    console.log(error)

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}