"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { RoleRequiredState, SignInRequiredState } from "@/components/ui/access-state";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useMemo, useState } from "react";
import Image from "next/image";
import type { Media, PaginatedResponse } from "@/types";

interface MediaFormData {
  title: string;
  synopsis: string;
  type: "MOVIE" | "SERIES";
  genres: string;
  releaseYear: number;
  director: string;
  cast: string;
  streamingPlatforms: string;
  posterUrl: string;
  trailerUrl: string;
  pricing: "FREE" | "PREMIUM";
  featured: boolean;
}

interface ApiErrorPayload {
  message?: string;
  errors?: Array<{ field?: string; message?: string }>;
}

const parseCsv = (value: string) =>
  value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const getApiErrorMessage = (error: Error & { response?: { data?: ApiErrorPayload } }) => {
  const data = error.response?.data;
  if (data?.errors?.length) {
    return data.errors
      .map((item) =>
        item.field ? `${item.field}: ${item.message ?? "Invalid value"}` : item.message,
      )
      .filter(Boolean)
      .join(" | ");
  }
  return data?.message || "Request failed";
};

const defaultForm: MediaFormData = {
  title: "",
  synopsis: "",
  type: "MOVIE",
  genres: "",
  releaseYear: 2024,
  director: "",
  cast: "",
  streamingPlatforms: "",
  posterUrl: "",
  trailerUrl: "",
  pricing: "FREE",
  featured: false,
};

export default function AdminMediaPage() {
  const { data: session } = useSession();
  const role = (session?.user as Record<string, unknown>)?.role as string | undefined;
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MediaFormData>(defaultForm);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-media", page],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<Media>>("/media", {
        params: { page, limit: 10 },
      });
      return res.data;
    },
    enabled: role === "ADMIN",
  });

  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => api.post("/media", data),
    onSuccess: () => {
      toast.success("Media created");
      queryClient.invalidateQueries({ queryKey: ["admin-media"] });
      setDialogOpen(false);
      setForm(defaultForm);
    },
    onError: (error: Error & { response?: { data?: ApiErrorPayload } }) =>
      toast.error(getApiErrorMessage(error)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      api.patch(`/media/${id}`, data),
    onSuccess: () => {
      toast.success("Media updated");
      queryClient.invalidateQueries({ queryKey: ["admin-media"] });
      setDialogOpen(false);
      setForm(defaultForm);
      setEditingId(null);
    },
    onError: (error: Error & { response?: { data?: ApiErrorPayload } }) =>
      toast.error(getApiErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/media/${id}`),
    onSuccess: () => {
      toast.success("Media deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-media"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const releaseYear = Number(form.releaseYear);
    const payload = {
      title: form.title.trim(),
      synopsis: form.synopsis.trim(),
      type: form.type,
      genres: parseCsv(form.genres),
      releaseYear,
      director: form.director.trim(),
      cast: parseCsv(form.cast),
      streamingPlatforms: parseCsv(form.streamingPlatforms),
      posterUrl: form.posterUrl.trim() || undefined,
      trailerUrl: form.trailerUrl.trim() || undefined,
      pricing: form.pricing,
      featured: form.featured,
    };

    if (!Number.isFinite(releaseYear)) {
      toast.error("releaseYear: Please enter a valid year");
      return;
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const openEdit = (media: Media) => {
    setEditingId(media.id);
    setForm({
      title: media.title,
      synopsis: media.synopsis,
      type: media.type,
      genres: media.genres.join(", "),
      releaseYear: media.releaseYear,
      director: media.director,
      cast: media.cast.join(", "),
      streamingPlatforms: media.streamingPlatforms.join(", "),
      posterUrl: media.posterUrl || "",
      trailerUrl: media.trailerUrl || "",
      pricing: media.pricing,
      featured: media.featured,
    });
    setDialogOpen(true);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(defaultForm);
    setDialogOpen(true);
  };

  const isPending = createMutation.isPending || updateMutation.isPending;
  const filteredMedia = useMemo(
    () =>
      data?.data.filter((item) => {
        const matchesSearch =
          item.title.toLowerCase().includes(search.toLowerCase()) ||
          item.director.toLowerCase().includes(search.toLowerCase());
        const matchesType = typeFilter === "ALL" || item.type === typeFilter;
        return matchesSearch && matchesType;
      }) ?? [],
    [data?.data, search, typeFilter],
  );

  if (!session?.user) {
    return (
      <SignInRequiredState
        title="Sign in to manage the library"
        description="Creating, editing, and deleting media records requires an admin account."
      />
    );
  }

  if (role !== "ADMIN") {
    return (
      <RoleRequiredState
        title="Admin access required"
        description="Library management is only available to administrator accounts."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="surface-card flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 gap-3">
          <Input
            placeholder="Filter by title or director"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="max-w-md rounded-full"
          />
          <Button
            variant={typeFilter === "ALL" ? "default" : "outline"}
            className="rounded-full"
            onClick={() => setTypeFilter("ALL")}
          >
            All
          </Button>
          <Button
            variant={typeFilter === "MOVIE" ? "default" : "outline"}
            className="rounded-full"
            onClick={() => setTypeFilter("MOVIE")}
          >
            Movies
          </Button>
          <Button
            variant={typeFilter === "SERIES" ? "default" : "outline"}
            className="rounded-full"
            onClick={() => setTypeFilter("SERIES")}
          >
            Series
          </Button>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button />} onClick={openCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Add Media
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingId ? "Edit Media" : "Add New Media"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={form.type}
                    onValueChange={(val) =>
                      setForm({ ...form, type: val as "MOVIE" | "SERIES" })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MOVIE">Movie</SelectItem>
                      <SelectItem value="SERIES">Series</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Synopsis</Label>
                <Textarea
                  value={form.synopsis}
                  onChange={(e) =>
                    setForm({ ...form, synopsis: e.target.value })
                  }
                  required
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Director</Label>
                  <Input
                    value={form.director}
                    onChange={(e) =>
                      setForm({ ...form, director: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Release Year</Label>
                  <Input
                    type="number"
                    value={form.releaseYear}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        releaseYear: parseInt(e.target.value) || 2024,
                      })
                    }
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Genres (comma-separated)</Label>
                <Input
                  value={form.genres}
                  onChange={(e) => setForm({ ...form, genres: e.target.value })}
                  placeholder="Action, Drama, Sci-Fi"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Cast (comma-separated)</Label>
                <Input
                  value={form.cast}
                  onChange={(e) => setForm({ ...form, cast: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Streaming Platforms (comma-separated)</Label>
                <Input
                  value={form.streamingPlatforms}
                  onChange={(e) =>
                    setForm({ ...form, streamingPlatforms: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Poster URL</Label>
                  <Input
                    value={form.posterUrl}
                    onChange={(e) =>
                      setForm({ ...form, posterUrl: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Trailer URL (YouTube)</Label>
                  <Input
                    value={form.trailerUrl}
                    onChange={(e) =>
                      setForm({ ...form, trailerUrl: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Pricing</Label>
                  <Select
                    value={form.pricing}
                    onValueChange={(val) =>
                      setForm({ ...form, pricing: val as "FREE" | "PREMIUM" })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FREE">Free</SelectItem>
                      <SelectItem value="PREMIUM">Premium</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 pt-8">
                  <Switch
                    checked={form.featured}
                    onCheckedChange={(val) =>
                      setForm({ ...form, featured: val })
                    }
                  />
                  <Label>Featured</Label>
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingId ? "Update" : "Create"} Media
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMedia.map((media) => (
            <Card key={media.id} className="surface-card">
              <CardContent className="pt-4">
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded">
                    <Image
                      src={media.posterUrl || "/placeholder.svg"}
                      alt={media.title}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold truncate">{media.title}</h3>
                      <Badge variant="outline" className="text-xs">
                        {media.type}
                      </Badge>
                      <Badge
                        variant={
                          media.pricing === "PREMIUM" ? "default" : "secondary"
                        }
                        className="text-xs"
                      >
                        {media.pricing}
                      </Badge>
                      {media.featured && (
                        <Badge className="text-xs">Featured</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {media.releaseYear} • {media.director}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => openEdit(media)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => deleteMutation.mutate(media.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {data?.pagination && data.pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              <Button
                variant="outline"
                className="rounded-full"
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
                className="rounded-full"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
