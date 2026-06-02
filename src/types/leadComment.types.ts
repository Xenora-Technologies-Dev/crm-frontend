export interface LeadCommentAuthor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface LeadComment {
  id: string;
  leadId: string;
  body: string;
  userId: string;
  createdAt: string;
  user: LeadCommentAuthor;
}
