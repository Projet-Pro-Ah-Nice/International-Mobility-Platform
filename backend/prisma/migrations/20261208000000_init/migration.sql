-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('STUDENT', 'ADMIN');

-- CreateEnum
CREATE TYPE "Continent" AS ENUM ('EUROPE', 'ASIA', 'AFRICA', 'NORTH_AMERICA', 'SOUTH_AMERICA', 'OCEANIA');

-- CreateEnum
CREATE TYPE "CefrLevel" AS ENUM ('A2', 'B1', 'B2', 'C1', 'C2');

-- CreateEnum
CREATE TYPE "EnglishTest" AS ENUM ('TOEIC', 'IELTS');

-- CreateEnum
CREATE TYPE "StayPeriod" AS ENUM ('AUTUMN_SEMESTER', 'SPRING_SEMESTER', 'FULL_YEAR');

-- CreateEnum
CREATE TYPE "DataField" AS ENUM ('IDENTITY', 'COORDINATES', 'DESCRIPTION', 'COST_OF_LIFE', 'PHOTO', 'OTHER');

-- CreateEnum
CREATE TYPE "CriterionType" AS ENUM ('NUMBER', 'BOOLEAN');

-- CreateEnum
CREATE TYPE "CriterionOrigin" AS ENUM ('BUILTIN', 'CUSTOM');

-- CreateEnum
CREATE TYPE "RuleType" AS ENUM ('WEIGHT', 'THRESHOLD', 'BONUS', 'TIEBREAK');

-- CreateEnum
CREATE TYPE "ComparisonOperator" AS ENUM ('GreaterThan', 'GreaterThanOrEqual', 'LessThan', 'LessThanOrEqual', 'Equal');

-- CreateEnum
CREATE TYPE "AssignmentAlgorithm" AS ENUM ('GALE_SHAPLEY', 'SERIAL_DICTATORSHIP');

-- CreateEnum
CREATE TYPE "RunStatus" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "WishOutcome" AS ENUM ('ACCEPTED', 'ELIMINATED', 'OUTRANKED', 'NOT_EVALUATED');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'STUDENT',

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Student" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "surname" TEXT NOT NULL,
    "gpa" DOUBLE PRECISION NOT NULL,
    "englishTest" "EnglishTest" NOT NULL,
    "englishScore" DOUBLE PRECISION NOT NULL,
    "associativeScore" INTEGER NOT NULL,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Destination" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "continent" "Continent" NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "description" TEXT NOT NULL,
    "taughtDomains" TEXT[],
    "teachingLanguages" TEXT[],
    "localLife" TEXT NOT NULL,
    "monthlyHousing" TEXT NOT NULL,
    "monthlyFood" TEXT NOT NULL,
    "monthlyTransport" TEXT NOT NULL,
    "monthlyTotal" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "seats" INTEGER NOT NULL,
    "minGpa" DOUBLE PRECISION NOT NULL,
    "minEnglishLevel" "CefrLevel" NOT NULL,
    "stayDurationMonths" INTEGER NOT NULL,
    "period" "StayPeriod" NOT NULL,
    "fees" DOUBLE PRECISION,

    CONSTRAINT "Destination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DestinationPhoto" (
    "id" SERIAL NOT NULL,
    "destinationId" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "altText" TEXT,
    "isDecorative" BOOLEAN NOT NULL DEFAULT false,
    "author" TEXT NOT NULL,
    "license" TEXT NOT NULL,
    "licenseUrl" TEXT,
    "sourceUrl" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "DestinationPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Wish" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "destinationId" INTEGER NOT NULL,
    "rank" INTEGER NOT NULL,

    CONSTRAINT "Wish_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Criterion" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "type" "CriterionType" NOT NULL DEFAULT 'NUMBER',
    "origin" "CriterionOrigin" NOT NULL DEFAULT 'BUILTIN',
    "builtinField" TEXT,
    "minValue" DOUBLE PRECISION,
    "maxValue" DOUBLE PRECISION,

    CONSTRAINT "Criterion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentCriterionValue" (
    "studentId" INTEGER NOT NULL,
    "criterionId" INTEGER NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "StudentCriterionValue_pkey" PRIMARY KEY ("studentId","criterionId")
);

-- CreateTable
CREATE TABLE "RuleConfiguration" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "RuleConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RuleConfigurationVersion" (
    "id" SERIAL NOT NULL,
    "configurationId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "version" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RuleConfigurationVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RuleItem" (
    "id" SERIAL NOT NULL,
    "versionId" INTEGER NOT NULL,
    "type" "RuleType" NOT NULL,
    "criterionId" INTEGER,
    "destinationId" INTEGER,
    "weight" DOUBLE PRECISION,
    "operator" "ComparisonOperator",
    "threshold" DOUBLE PRECISION,
    "bonusPoints" DOUBLE PRECISION,
    "descending" BOOLEAN NOT NULL DEFAULT true,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "RuleItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssignmentRun" (
    "id" SERIAL NOT NULL,
    "versionId" INTEGER NOT NULL,
    "triggeredById" INTEGER NOT NULL,
    "algorithm" "AssignmentAlgorithm" NOT NULL,
    "status" "RunStatus" NOT NULL DEFAULT 'PENDING',
    "label" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "inputHash" TEXT,
    "durationMs" INTEGER,
    "firstWishRate" DOUBLE PRECISION,
    "unassignedRate" DOUBLE PRECISION,
    "averageRank" DOUBLE PRECISION,
    "isStable" BOOLEAN,
    "blockingPairs" INTEGER,

    CONSTRAINT "AssignmentRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Assignment" (
    "id" SERIAL NOT NULL,
    "runId" INTEGER NOT NULL,
    "studentId" INTEGER NOT NULL,
    "destinationId" INTEGER,
    "wishRank" INTEGER,
    "score" DOUBLE PRECISION,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssignmentExplanation" (
    "id" SERIAL NOT NULL,
    "assignmentId" INTEGER NOT NULL,
    "destinationId" INTEGER NOT NULL,
    "wishRank" INTEGER NOT NULL,
    "outcome" "WishOutcome" NOT NULL,
    "studentScore" DOUBLE PRECISION,
    "cutoffScore" DOUBLE PRECISION,
    "message" TEXT,
    "details" JSONB,

    CONSTRAINT "AssignmentExplanation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PushDevice" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "token" TEXT NOT NULL,

    CONSTRAINT "PushDevice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Student_userId_key" ON "Student"("userId");

-- CreateIndex
CREATE INDEX "Destination_continent_idx" ON "Destination"("continent");

-- CreateIndex
CREATE INDEX "Destination_country_idx" ON "Destination"("country");

-- CreateIndex
CREATE INDEX "DestinationPhoto_destinationId_idx" ON "DestinationPhoto"("destinationId");

-- CreateIndex
CREATE UNIQUE INDEX "Wish_studentId_rank_key" ON "Wish"("studentId", "rank");

-- CreateIndex
CREATE UNIQUE INDEX "Wish_studentId_destinationId_key" ON "Wish"("studentId", "destinationId");

-- CreateIndex
CREATE UNIQUE INDEX "Criterion_key_key" ON "Criterion"("key");

-- CreateIndex
CREATE UNIQUE INDEX "RuleConfigurationVersion_configurationId_version_key" ON "RuleConfigurationVersion"("configurationId", "version");

-- CreateIndex
CREATE INDEX "RuleItem_versionId_idx" ON "RuleItem"("versionId");

-- CreateIndex
CREATE INDEX "Assignment_runId_destinationId_idx" ON "Assignment"("runId", "destinationId");

-- CreateIndex
CREATE UNIQUE INDEX "Assignment_runId_studentId_key" ON "Assignment"("runId", "studentId");

-- CreateIndex
CREATE UNIQUE INDEX "AssignmentExplanation_assignmentId_wishRank_key" ON "AssignmentExplanation"("assignmentId", "wishRank");

-- CreateIndex
CREATE UNIQUE INDEX "PushDevice_token_key" ON "PushDevice"("token");

-- AddForeignKey
ALTER TABLE "Student" ADD CONSTRAINT "Student_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DestinationPhoto" ADD CONSTRAINT "DestinationPhoto_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Wish" ADD CONSTRAINT "Wish_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Wish" ADD CONSTRAINT "Wish_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentCriterionValue" ADD CONSTRAINT "StudentCriterionValue_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentCriterionValue" ADD CONSTRAINT "StudentCriterionValue_criterionId_fkey" FOREIGN KEY ("criterionId") REFERENCES "Criterion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RuleConfigurationVersion" ADD CONSTRAINT "RuleConfigurationVersion_configurationId_fkey" FOREIGN KEY ("configurationId") REFERENCES "RuleConfiguration"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RuleConfigurationVersion" ADD CONSTRAINT "RuleConfigurationVersion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RuleItem" ADD CONSTRAINT "RuleItem_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "RuleConfigurationVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RuleItem" ADD CONSTRAINT "RuleItem_criterionId_fkey" FOREIGN KEY ("criterionId") REFERENCES "Criterion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RuleItem" ADD CONSTRAINT "RuleItem_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssignmentRun" ADD CONSTRAINT "AssignmentRun_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "RuleConfigurationVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssignmentRun" ADD CONSTRAINT "AssignmentRun_triggeredById_fkey" FOREIGN KEY ("triggeredById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_runId_fkey" FOREIGN KEY ("runId") REFERENCES "AssignmentRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssignmentExplanation" ADD CONSTRAINT "AssignmentExplanation_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "Assignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssignmentExplanation" ADD CONSTRAINT "AssignmentExplanation_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PushDevice" ADD CONSTRAINT "PushDevice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
