import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import axios from 'axios';
import { Navigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function AdminDashboard() {
  const { user, token } = useAuthStore();
  const [users, setUsers] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers();
      fetchRequests();
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data.data.users);
    } catch (error) {
      toast.error('Failed to fetch users');
    }
  };

  const fetchRequests = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/organizer-requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRequests(response.data.data.requests);
    } catch (error) {
      toast.error('Failed to fetch requests');
    }
  };

  const updateUserRole = async (userId: string, role: string) => {
    try {
      await axios.put(
        `${API_URL}/admin/users/${userId}/role`,
        { role },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('User role updated');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  const reviewRequest = async (requestId: string, status: string) => {
    try {
      await axios.put(
        `${API_URL}/admin/organizer-requests/${requestId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Request ${status}`);
      fetchRequests();
    } catch (error) {
      toast.error('Failed to review request');
    }
  };

  if (user?.role !== 'admin') {
    return <Navigate to="/" />;
  }

  return (
    <div className="container max-w-7xl mx-auto py-20 px-4">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <Tabs defaultValue="users" className="w-full">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="requests">Organizer Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">All Users</h2>
            <div className="space-y-4">
              {users.map((u) => (
                <div
                  key={u._id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium">{u.username}</p>
                    <p className="text-sm text-muted-foreground">{u.walletAddress}</p>
                    <p className="text-sm">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge>{u.role}</Badge>
                    <select
                      className="p-2 border rounded"
                      value={u.role}
                      onChange={(e) => updateUserRole(u._id, e.target.value)}
                    >
                      <option value="attendee">Attendee</option>
                      <option value="organizer">Organizer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="requests">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Organizer Requests</h2>
            <div className="space-y-4">
              {requests.map((req) => (
                <div key={req._id} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{req.organizationName}</p>
                      <p className="text-sm text-muted-foreground">
                        {req.user?.username} ({req.user?.walletAddress})
                      </p>
                      <Badge className="mt-2">{req.organizationType}</Badge>
                    </div>
                    <Badge variant={req.status === 'pending' ? 'default' : 'secondary'}>
                      {req.status}
                    </Badge>
                  </div>
                  <p className="text-sm">{req.description}</p>
                  <div className="text-sm space-y-1">
                    <p>Email: {req.contactEmail}</p>
                    {req.contactPhone && <p>Phone: {req.contactPhone}</p>}
                    {req.website && <p>Website: {req.website}</p>}
                  </div>
                  {req.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => reviewRequest(req._id, 'approved')}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => reviewRequest(req._id, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
