import { ApplicationTimelineEntry } from './timeline.types';

export interface ITimelineRepository {
  findByApplication(applicationId: string): Promise<ApplicationTimelineEntry[]>;
  save(entry: ApplicationTimelineEntry): Promise<void>;
}
