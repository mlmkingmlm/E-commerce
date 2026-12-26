import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },

        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Checkout",
            required: true
        },

        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },

        review: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 1000
        }
    },
    {
        timestamps: true
    }
);


// One user can review a particular product only once for an order
reviewSchema.index(
    {
        user: 1,
        product: 1,
        order: 1
    },
    {
        unique: true
    }
);


const ReviewModel =
    mongoose.models.Review ||
    mongoose.model("Review", reviewSchema);


export default ReviewModel;