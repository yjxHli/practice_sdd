export interface NotificationDTO {
  id: string;
  receiverId: string;
  type: string;
  title: string;
  content: string;
  relatedId: string | null;
  isRead: boolean;
  createdAt: Date;
}
