"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ReviewFormProps {
  mediaId: string;
  mediaTitle: string;
}

export function ReviewForm({ mediaId, mediaTitle }: ReviewFormProps) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [hasSpoiler, setHasSpoiler] = useState(false);
  const [open, setOpen] = useState(false);

  const mutation = useMutation({
    mutationFn: (data: {
      rating: number;
      content: string;
      tags: string[];
      hasSpoiler: boolean;
      mediaId: string;
    }) => api.post("/reviews", data),
    onSuccess: () => {
      toast.success("Review submitted for approval!");
      setRating(0);
      setContent("");
      setTags("");
      setHasSpoiler(false);
      setOpen(false);
      queryClient.invalidateQueries({
        queryKey: ["reviews", "media", mediaId],
      });
    },
    onError: (
      error: Error & { response?: { data?: { message?: string } } },
    ) => {
      toast.error(error.response?.data?.message || "Failed to submit review");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    if (content.length < 10) {
      toast.error("Review must be at least 10 characters");
      return;
    }
    mutation.mutate({
      rating,
      content,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      hasSpoiler,
      mediaId,
    });
  };

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} variant="outline">
        Write a Review for {mediaTitle}
      </Button>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Write a Review</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Rating</Label>
            <StarRating value={rating} onChange={setRating} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="review-content">Your Review</Label>
            <Textarea
              id="review-content"
              placeholder="Share your thoughts about this title..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              required
              minLength={10}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="review-tags">Tags (comma-separated)</Label>
            <Input
              id="review-tags"
              placeholder="classic, underrated, family-friendly"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="spoiler"
              checked={hasSpoiler}
              onCheckedChange={setHasSpoiler}
            />
            <Label htmlFor="spoiler">Contains spoilers</Label>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Submit Review
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
