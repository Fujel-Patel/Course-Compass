import { model, models, Schema, type InferSchemaType } from 'mongoose';

const UniversitySchema = new Schema(
  {
    universityName: { type: String, required: true, index: true },
    uniqueCode: { type: String, required: true, unique: true, index: true },
    imageUrl: { type: String },
    locationCity: { type: String, required: true },
    locationCountry: { type: String, required: true },
    fullAddress: { type: String, required: true },
    establishedYear: { type: Number, required: true },
    type: { type: String, required: true },
    partnerUniversity: { type: Boolean, required: true },
    description: { type: String, required: true },
    longDescription: { type: String, required: true },
    officialWebsite: { type: String, required: true },
    email: { type: String, required: true },
    contactNumber: { type: String, required: true },
    applicationFeeWaived: { type: Boolean, required: true },
    usNewsWorldReport: { type: Number },
    qsRanking: { type: Number },
    theRanking: { type: Number },
    arwuRanking: { type: Number },
    ourRanking: { type: Number },
    fieldsOfStudy: [{ type: String }],
    programOfferings: [{ type: String }],
    tuitionFeesMin: { type: Number, required: true },
    tuitionFeesMax: { type: Number, required: true },
    tuitionFeesCurrency: { type: String, required: true },
    tuitionFeesNotes: { type: String },
    admissionRequirements: { type: String, required: true },
    campusLife: { type: String, required: true },
  },
  {
    timestamps: true,
    strict: false,
  }
);

UniversitySchema.index({ universityName: 'text', description: 'text', fieldsOfStudy: 'text' });

export type UniversityDocument = InferSchemaType<typeof UniversitySchema>;

export const UniversityModel = models.University || model('University', UniversitySchema);
