'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import * as leadService from '@/services/lead.service';
function formatCommentTime(iso: string) {
  return new Date(iso).toLocaleString('en-AE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function initials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

interface LeadCommentsProps {
  leadId: string;
}

export function LeadComments({ leadId }: LeadCommentsProps) {
  const queryClient = useQueryClient();
  const [text, setText] = useState('');

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ['lead-comments', leadId],
    queryFn: () => leadService.getLeadComments(leadId),
  });

  const postMutation = useMutation({
    mutationFn: (body: string) => leadService.addLeadComment(leadId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lead-comments', leadId] });
      setText('');
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    await postMutation.mutateAsync(trimmed);
  };

  return (
    <div className="flex flex-col">
      <div className="mb-4 flex items-center gap-2">
        <MessageCircle className="h-5 w-5 text-primary" />
        <h3 className="font-semibold">Comments</h3>
        <span className="text-sm text-muted-foreground">({comments.length})</span>
      </div>

      <div className="max-h-[420px] space-y-4 overflow-y-auto pr-1">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-12 w-full" />
              </div>
            </div>
          ))
        ) : comments.length === 0 ? (
          <p className="rounded-lg border border-dashed bg-muted/30 py-8 text-center text-sm text-muted-foreground">
            No comments yet. Be the first to add one.
          </p>
        ) : (
          comments.map((comment) => (
            <article key={comment.id} className="flex gap-3">
              <Avatar className="h-10 w-10 shrink-0 border-2 border-primary/20">
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {initials(comment.user.firstName, comment.user.lastName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="rounded-2xl rounded-tl-sm bg-muted/60 px-4 py-3 shadow-sm">
                  <div className="mb-1 flex flex-wrap items-baseline gap-x-2 gap-y-0">
                    <span className="text-sm font-semibold text-foreground">
                      {comment.user.firstName} {comment.user.lastName}
                    </span>
                    <time
                      className="text-xs text-muted-foreground"
                      dateTime={comment.createdAt}
                      title={formatCommentTime(comment.createdAt)}
                    >
                      {formatCommentTime(comment.createdAt)}
                    </time>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                    {comment.body}
                  </p>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 border-t pt-4">
        <Textarea
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          className="resize-none"
          disabled={postMutation.isPending}
        />
        <div className="mt-2 flex justify-end">
          <Button type="submit" size="sm" disabled={!text.trim() || postMutation.isPending}>
            <Send className="mr-1 h-4 w-4" />
            {postMutation.isPending ? 'Posting...' : 'Post comment'}
          </Button>
        </div>
      </form>
    </div>
  );
}
