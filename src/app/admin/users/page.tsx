"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { RoleRequiredState, SignInRequiredState } from "@/components/ui/access-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMemo, useState } from "react";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  createdAt: string;
  _count: { reviews: number; comments: number; subscriptions: number };
}

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const role = (session?.user as Record<string, unknown>)?.role as string | undefined;
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", page],
    queryFn: async () => {
      const res = await api.get<{
        data: AdminUser[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>("/admin/users", { params: { page, limit: 10 } });
      return res.data;
    },
    enabled: role === "ADMIN",
  });
  const filteredUsers = useMemo(
    () =>
      data?.data.filter((user) => {
        const matchesSearch =
          user.name.toLowerCase().includes(search.toLowerCase()) ||
          user.email.toLowerCase().includes(search.toLowerCase());
        const matchesRole = roleFilter === "ALL" || user.role === roleFilter;
        return matchesSearch && matchesRole;
      }) ?? [],
    [data?.data, roleFilter, search],
  );

  if (!session?.user) {
    return (
      <SignInRequiredState
        title="Sign in to access user management"
        description="Administrative user tables are only available after signing in with an authorized account."
      />
    );
  }

  if (role !== "ADMIN") {
    return (
      <RoleRequiredState
        title="Admin access required"
        description="User management is reserved for administrator accounts."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="surface-card p-6">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <Input
            placeholder="Filter users by name or email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="rounded-full"
          />
          <Button
            variant={roleFilter === "ALL" ? "default" : "outline"}
            className="rounded-full"
            onClick={() => setRoleFilter("ALL")}
          >
            All roles
          </Button>
          <div className="flex gap-2">
            <Button
              variant={roleFilter === "ADMIN" ? "default" : "outline"}
              className="rounded-full"
              onClick={() => setRoleFilter("ADMIN")}
            >
              Admin
            </Button>
            <Button
              variant={roleFilter === "MANAGER" ? "default" : "outline"}
              className="rounded-full"
              onClick={() => setRoleFilter("MANAGER")}
            >
              Manager
            </Button>
            <Button
              variant={roleFilter === "USER" ? "default" : "outline"}
              className="rounded-full"
              onClick={() => setRoleFilter("USER")}
            >
              User
            </Button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : (
        <Card className="surface-card">
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Reviews</TableHead>
                  <TableHead>Comments</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user.image || ""} />
                          <AvatarFallback>
                            {user.name?.[0]?.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {user.email}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          user.role === "ADMIN" ? "default" : "secondary"
                        }
                      >
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>{user._count.reviews}</TableCell>
                    <TableCell>{user._count.comments}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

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
          </CardContent>
        </Card>
      )}
    </div>
  );
}
