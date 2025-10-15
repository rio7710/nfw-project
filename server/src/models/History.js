const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  actionType: {
    type: String,
    enum: ['create', 'update', 'delete'],
    required: true
  },
  details: {
    type: String,
    required: true
  },
  relatedId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'relatedModel'
  },
  relatedModel: {
    type: String,
    enum: ['Lecture', 'Session', 'User'],
    required: function() {
      return !!this.relatedId;
    }
  },
  changes: {
    type: Object
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// 인덱스 생성
historySchema.index({ timestamp: -1 });
historySchema.index({ userId: 1, timestamp: -1 });
historySchema.index({ actionType: 1, timestamp: -1 });

module.exports = mongoose.model('History', historySchema);
