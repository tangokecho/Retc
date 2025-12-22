import { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../App";
import DashboardLayout from "../components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Calendar } from "../components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Clock,
  Plus,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Calendar as CalendarIcon
} from "lucide-react";
import { format, parseISO, isAfter, isBefore, addDays } from "date-fns";

const Deadlines = () => {
  const [deadlines, setDeadlines] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    transaction_id: "",
    title: "",
    due_date: "",
    priority: "medium",
    description: ""
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("tc_token");
      const headers = { Authorization: `Bearer ${token}` };

      const [dlRes, txRes] = await Promise.all([
        axios.get(`${API}/deadlines`, { headers, withCredentials: true }),
        axios.get(`${API}/transactions`, { headers, withCredentials: true })
      ]);

      setDeadlines(dlRes.data);
      setTransactions(txRes.data);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateDeadline = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("tc_token");
      await axios.post(`${API}/deadlines`, formData, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setIsDialogOpen(false);
      setFormData({ transaction_id: "", title: "", due_date: "", priority: "medium", description: "" });
      fetchData();
    } catch (error) {
      console.error("Failed to create deadline:", error);
    }
  };

  const handleToggleStatus = async (deadline) => {
    try {
      const token = localStorage.getItem("tc_token");
      const newStatus = deadline.status === "completed" ? "pending" : "completed";
      await axios.put(`${API}/deadlines/${deadline.deadline_id}`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      fetchData();
    } catch (error) {
      console.error("Failed to update deadline:", error);
    }
  };

  const getDeadlineStatus = (deadline) => {
    if (deadline.status === "completed") return "completed";
    const due = parseISO(deadline.due_date);
    const now = new Date();
    if (isBefore(due, now)) return "overdue";
    if (isBefore(due, addDays(now, 3))) return "urgent";
    return "pending";
  };

  const categorizedDeadlines = {
    overdue: deadlines.filter(d => getDeadlineStatus(d) === "overdue"),
    urgent: deadlines.filter(d => getDeadlineStatus(d) === "urgent"),
    upcoming: deadlines.filter(d => getDeadlineStatus(d) === "pending"),
    completed: deadlines.filter(d => getDeadlineStatus(d) === "completed")
  };

  const deadlineDates = deadlines.map(d => parseISO(d.due_date));

  if (loading) {
    return (
      <DashboardLayout title="Deadlines">
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-ingenuity border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  const DeadlineCard = ({ deadline }) => {
    const status = getDeadlineStatus(deadline);
    const tx = transactions.find(t => t.transaction_id === deadline.transaction_id);
    
    return (
      <div
        className={`flex items-center justify-between p-4 rounded-lg border transition-all ${
          status === "overdue"
            ? "bg-red-500/10 border-red-500/30"
            : status === "urgent"
            ? "bg-orange-500/10 border-orange-500/30"
            : status === "completed"
            ? "bg-ingenuity/10 border-ingenuity/30 opacity-70"
            : "bg-black/30 border-execution"
        }`}
        data-testid={`deadline-card-${deadline.deadline_id}`}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => handleToggleStatus(deadline)}
            className="hover:scale-110 transition-transform"
            data-testid={`toggle-deadline-${deadline.deadline_id}`}
          >
            {status === "completed" ? (
              <CheckCircle className="w-6 h-6 text-ingenuity" />
            ) : status === "overdue" ? (
              <XCircle className="w-6 h-6 text-red-500" />
            ) : (
              <div className={`w-6 h-6 rounded-full border-2 ${
                status === "urgent" ? "border-orange-500" : "border-gray-500"
              }`} />
            )}
          </button>
          <div>
            <p className={`font-medium ${status === "completed" ? "line-through text-gray-500" : ""}`}>
              {deadline.title}
            </p>
            <p className="text-sm text-gray-500">
              {tx?.property_address || "Unknown Transaction"} • {format(parseISO(deadline.due_date), "MMM d, yyyy")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`priority-dot priority-${deadline.priority}`} />
          <span className="text-sm text-gray-400 capitalize">{deadline.priority}</span>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout title="Deadline Matrix" subtitle="AI-managed deadline tracking with escalation protocols">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="card-surface lg:col-span-1">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-legacy" />
              Calendar View
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md"
              modifiers={{
                deadline: deadlineDates
              }}
              modifiersStyles={{
                deadline: { backgroundColor: "rgba(0, 255, 68, 0.2)", borderRadius: "50%" }
              }}
            />
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-gray-400">Overdue: {categorizedDeadlines.overdue.length}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-orange-500" />
                <span className="text-gray-400">Urgent: {categorizedDeadlines.urgent.length}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-ingenuity" />
                <span className="text-gray-400">Upcoming: {categorizedDeadlines.upcoming.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Deadlines List */}
        <div className="lg:col-span-2 space-y-6">
          {/* Add Deadline Button */}
          <div className="flex justify-end">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="btn-primary gap-2" data-testid="add-deadline-btn">
                  <Plus className="w-4 h-4" />
                  Add Deadline
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-surface border-execution max-w-lg">
                <DialogHeader>
                  <DialogTitle className="font-heading text-xl">Add New Deadline</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateDeadline} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label className="text-gray-400 text-sm font-mono uppercase">Transaction</Label>
                    <Select
                      value={formData.transaction_id}
                      onValueChange={(v) => setFormData({ ...formData, transaction_id: v })}
                    >
                      <SelectTrigger className="input-dark" data-testid="dl-transaction-select">
                        <SelectValue placeholder="Select transaction" />
                      </SelectTrigger>
                      <SelectContent className="bg-surface border-execution">
                        {transactions.map((tx) => (
                          <SelectItem key={tx.transaction_id} value={tx.transaction_id}>
                            {tx.property_address}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-400 text-sm font-mono uppercase">Title</Label>
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Inspection Deadline"
                      className="input-dark"
                      required
                      data-testid="dl-title-input"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-400 text-sm font-mono uppercase">Due Date</Label>
                      <Input
                        type="date"
                        value={formData.due_date}
                        onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                        className="input-dark"
                        required
                        data-testid="dl-due-date-input"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-400 text-sm font-mono uppercase">Priority</Label>
                      <Select
                        value={formData.priority}
                        onValueChange={(v) => setFormData({ ...formData, priority: v })}
                      >
                        <SelectTrigger className="input-dark" data-testid="dl-priority-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-surface border-execution">
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-4">
                    <Button type="button" variant="outline" className="btn-secondary flex-1" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="btn-primary flex-1" data-testid="dl-submit-btn">
                      Add Deadline
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Overdue */}
          {categorizedDeadlines.overdue.length > 0 && (
            <Card className="card-surface border-red-500/30">
              <CardHeader className="pb-2">
                <CardTitle className="font-heading text-red-500 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Overdue ({categorizedDeadlines.overdue.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {categorizedDeadlines.overdue.map((dl) => (
                  <DeadlineCard key={dl.deadline_id} deadline={dl} />
                ))}
              </CardContent>
            </Card>
          )}

          {/* Urgent */}
          {categorizedDeadlines.urgent.length > 0 && (
            <Card className="card-surface border-orange-500/30">
              <CardHeader className="pb-2">
                <CardTitle className="font-heading text-orange-500 flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Urgent - Due Soon ({categorizedDeadlines.urgent.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {categorizedDeadlines.urgent.map((dl) => (
                  <DeadlineCard key={dl.deadline_id} deadline={dl} />
                ))}
              </CardContent>
            </Card>
          )}

          {/* Upcoming */}
          <Card className="card-surface">
            <CardHeader className="pb-2">
              <CardTitle className="font-heading flex items-center gap-2">
                <Clock className="w-5 h-5 text-ingenuity" />
                Upcoming ({categorizedDeadlines.upcoming.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {categorizedDeadlines.upcoming.length > 0 ? (
                categorizedDeadlines.upcoming.map((dl) => (
                  <DeadlineCard key={dl.deadline_id} deadline={dl} />
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">No upcoming deadlines</p>
              )}
            </CardContent>
          </Card>

          {/* Completed */}
          {categorizedDeadlines.completed.length > 0 && (
            <Card className="card-surface opacity-70">
              <CardHeader className="pb-2">
                <CardTitle className="font-heading text-gray-500 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Completed ({categorizedDeadlines.completed.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {categorizedDeadlines.completed.map((dl) => (
                  <DeadlineCard key={dl.deadline_id} deadline={dl} />
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Deadlines;
