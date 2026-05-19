import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  grades: { type: [Number], default: [] },
  course: { type: Number, required: true, min: 1 },
  email: { type: String, default: null },
  image: { type: String, default: null },
});

export const Student = mongoose.model('Student', studentSchema);
