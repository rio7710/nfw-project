
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const lectureSchema = new Schema(
	{
		title: {
			type: String,
			required: true,
			trim: true,
		},
		description: {
			type: String,
			required: true,
		},
		// human-friendly lecture code (e.g. a1234567)
		code: {
			type: String,
			unique: true,
			sparse: true,
			trim: true,
		},
		instructor: {
			type: Schema.Types.ObjectId,
			ref: 'User', // Assuming instructors are also users
			required: true,
		},
		// Add other lecture-related fields as needed
		// For example: students enrolled, capacity, etc.
	},
	{ timestamps: true }
);

const Lecture = mongoose.model('Lecture', lectureSchema);

module.exports = Lecture;
