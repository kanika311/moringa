import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ITestimonial extends Document {
  name: string;
  roleOrCity: string;
  rating: number;
  quote: string;
  avatar?: string;
  isActive: boolean;
  order: number;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    name: { type: String, required: true },
    roleOrCity: { type: String, default: 'Verified Buyer' },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    quote: { type: String, required: true },
    avatar: { type: String },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Testimonial: Model<ITestimonial> =
  mongoose.models.Testimonial || mongoose.model<ITestimonial>('Testimonial', TestimonialSchema);
