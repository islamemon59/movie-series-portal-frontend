"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarRating } from "@/components/ui/star-rating";
import { ThumbsUp, AlertTriangle, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { CommentSection } from "@/components/comment/comment-section";
import type { ReviewWithUser } from "@/types";

interface ReviewCardProps {
  review: ReviewWithUser;
  showMedia?: boolean;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [showComments, setShowComments] = useState(false);
  const [showSpoiler, setShowSpoiler] = useState(false);

  const likeMutation = useMutation({
    mutationFn: () => api.post(`/reviews/${review.id}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
    onError: () => toast.error("Please sign in to like reviews"),
  });

  return (
    <Card>
      <CardContent className="pt-6 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={review.user.image || ""} />
              <AvatarFallback>
                {review.user.name?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm">{review.user.name}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(review.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <StarRating value={review.rating} readonly size="sm" />
        </div>

        {review.hasSpoiler && !showSpoiler ? (
          <div className="bg-muted rounded-lg p-4 text-center">
            <AlertTriangle className="h-5 w-5 mx-auto mb-2 text-yellow-500" />
            <p className="text-sm text-muted-foreground mb-2">
              This review contains spoilers
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowSpoiler(true)}
            >
              Show Spoiler
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground leading-relaxed">
            {review.content}
          </p>
        )}

        {review.tags.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            {review.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex items-center gap-4 pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              session?.user
                ? likeMutation.mutate()
                : toast.error("Please sign in")
            }
            disabled={likeMutation.isPending}
          >
            <ThumbsUp className="h-4 w-4 mr-1" />
            {review._count.likes}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageSquare className="h-4 w-4 mr-1" />
            {review._count.comments}
          </Button>
        </div>

        {showComments && <CommentSection reviewId={review.id} />}
      </CardContent>
    </Card>
  );
}
