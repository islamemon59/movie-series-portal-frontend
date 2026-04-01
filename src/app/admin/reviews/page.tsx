"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarRating } from "@/components/ui/star-rating";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, X, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

interface AdminReview {
  id: string;
  rating: number;
  content: string;
  tags: string[];
  hasSpoiler: boolean;
  status: "PENDING" | "PUBLISHED" | "UNPUBLISHED";
  createdAt: string;
  user: { id: string; name: string; image: string | null; email: string };
  media: { id: string; title: string; type: string };
  _count: { likes: number; comments: number };
}

export default function AdminReviewsPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("PENDING");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-reviews", tab, page],
    queryFn: async () => {
      const res = await api.get<{
        data: AdminReview[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>("/reviews/admin/all", { params: { page, limit: 10, status: tab } });
      return res.data;
    },
    enabled: (session?.user as Record<string, unknown>)?.role === "ADMIN",
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/reviews/${id}/status`, { status }),
    onSuccess: () => {
      toast.success("Review status updated");
      queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/reviews/${id}`),
    onSuccess: () => {
      toast.success("Review deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
    },
  });

  if ((session?.user as Record<string, unknown>)?.role !== "ADMIN") {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p>Admin access required</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Manage Reviews</h1>

      <Tabs
        value={tab}
        onValueChange={(val) => {
          setTab(val);
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="PENDING">Pending</TabsTrigger>
          <TabsTrigger value="PUBLISHED">Published</TabsTrigger>
          <TabsTrigger value="UNPUBLISHED">Unpublished</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-6">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : data?.data?.length ? (
            <div className="space-y-4">
              {data.data.map((review) => (
                <Card key={review.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={review.user.image || ""} />
                            <AvatarFallback>
                              {review.user.name?.[0]?.toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">
                              {review.user.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {review.user.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{review.media.title}</Badge>
                          <Badge variant="outline" className="text-xs">
                            {review.media.type}
                          </Badge>
                          <StarRating
                            value={review.rating}
                            readonly
                            size="sm"
                          />
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {review.content}
                        </p>
                        {review.tags.length > 0 && (
                          <div className="flex gap-1">
                            {review.tags.map((tag) => (
                              <Badge
                                key={tag}
                                variant="secondary"
                                className="text-xs"
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                        {review.hasSpoiler && (
                          <Badge variant="destructive" className="text-xs">
                            Spoiler
                          </Badge>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        {review.status !== "PUBLISHED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              statusMutation.mutate({
                                id: review.id,
                                status: "PUBLISHED",
                              })
                            }
                            disabled={statusMutation.isPending}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                        )}
                        {review.status !== "UNPUBLISHED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              statusMutation.mutate({
                                id: review.id,
                                status: "UNPUBLISHED",
                              })
                            }
                            disabled={statusMutation.isPending}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Unpublish
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteMutation.mutate(review.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {data.pagination.totalPages > 1 && (
                <div className="flex justify-center gap-2">
                  <Button
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="flex items-center px-4 text-sm text-muted-foreground">
                    Page {page} of {data.pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={page >= data.pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-center py-8 text-muted-foreground">
              No {tab.toLowerCase()} reviews
            </p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
