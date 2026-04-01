"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import type { CommentWithReplies, PaginatedResponse } from "@/types";

interface CommentSectionProps {
  reviewId: string;
}

export function CommentSection({ reviewId }: CommentSectionProps) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");

  const { data } = useQuery({
    queryKey: ["comments", reviewId],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<CommentWithReplies>>(
        `/comments/review/${reviewId}`,
      );
      return res.data.data;
    },
  });

  const addComment = useMutation({
    mutationFn: (data: {
      content: string;
      reviewId: string;
      parentId?: string;
    }) => api.post("/comments", data),
    onSuccess: () => {
      setContent("");
      setReplyContent("");
      setReplyTo(null);
      queryClient.invalidateQueries({ queryKey: ["comments", reviewId] });
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success("Comment added");
    },
    onError: () => toast.error("Failed to add comment"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    addComment.mutate({ content, reviewId });
  };

  const handleReply = (parentId: string) => {
    if (!replyContent.trim()) return;
    addComment.mutate({ content: replyContent, reviewId, parentId });
  };

  return (
    <div className="space-y-4 pt-2 border-t">
      {session?.user && (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Textarea
            placeholder="Write a comment..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={2}
            className="text-sm"
          />
          <Button
            type="submit"
            size="icon"
            disabled={addComment.isPending || !content.trim()}
          >
            {addComment.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>
      )}

      {data?.map((comment) => (
        <div key={comment.id} className="space-y-2">
          <div className="flex items-start gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={comment.user.image || ""} />
              <AvatarFallback className="text-xs">
                {comment.user.name?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="bg-muted rounded-lg p-2">
                <p className="text-xs font-medium">{comment.user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {comment.content}
                </p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-muted-foreground">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
                {session?.user && (
                  <button
                    className="text-[10px] text-primary hover:underline"
                    onClick={() =>
                      setReplyTo(replyTo === comment.id ? null : comment.id)
                    }
                  >
                    Reply
                  </button>
                )}
              </div>
              {replyTo === comment.id && (
                <div className="flex gap-2 mt-2">
                  <Textarea
                    placeholder="Write a reply..."
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    rows={1}
                    className="text-xs"
                  />
                  <Button
                    size="sm"
                    onClick={() => handleReply(comment.id)}
                    disabled={addComment.isPending}
                  >
                    Reply
                  </Button>
                </div>
              )}
              {/* Nested replies */}
              {comment.replies?.map((reply) => (
                <div
                  key={reply.id}
                  className="flex items-start gap-2 mt-2 ml-4"
                >
                  <Avatar className="h-5 w-5">
                    <AvatarImage src={reply.user.image || ""} />
                    <AvatarFallback className="text-[10px]">
                      {reply.user.name?.[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-lg p-2 flex-1">
                    <p className="text-xs font-medium">{reply.user.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {reply.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
