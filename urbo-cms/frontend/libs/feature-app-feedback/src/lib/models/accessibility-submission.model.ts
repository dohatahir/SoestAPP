import { DeviceEnvironment } from './device-environment.model';
import { ImageFile } from '@sw-code/urbo-cms-core';

export class AccessibilitySubmission {
  id: string;
  createdAt: Date;
  answer: string;
  environment?: DeviceEnvironment;
  images: ImageFile[] = [];
  email?: string;
  metadata?: string;

  constructor(
    id: string,
    createdAt: Date,
    answer: string,
    environment: DeviceEnvironment,
    images: ImageFile[] = [],
    email?: string,
    metadata?: string,
  ) {
    this.id = id;
    this.createdAt = createdAt;
    this.answer = answer;
    this.environment = environment;
    this.images = images;
    this.email = email;
    this.metadata = metadata;
  }
}

export class AccessibilitySubmissionAnswer {
  questionId?: string;
  selectedOptionId?: string;
  freeText?: string;

  constructor(questionId: string, selectedOptionId: string, freeText: string) {
    this.questionId = questionId;
    this.selectedOptionId = selectedOptionId;
    this.freeText = freeText;
  }
}
