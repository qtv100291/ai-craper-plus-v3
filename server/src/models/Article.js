import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  author:    { type: String, required: true },
  date:      { type: Date,   required: true },
  summary:   { type: String, default: '' },
  url:       { type: String, required: true },
  source:    { type: String, required: true, enum: ['devto', 'freecodecamp'] },
  sourceId:  { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

// Compound unique index for deduplication
articleSchema.index({ source: 1, sourceId: 1 }, { unique: true });

// Index for date queries
articleSchema.index({ date: -1 });

// Index for source filtering
articleSchema.index({ source: 1 });

const Article = mongoose.model('Article', articleSchema);

export default Article;
