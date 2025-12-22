import { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../App";
import DashboardLayout from "../components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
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
  Users,
  Plus,
  Search,
  Mail,
  Phone,
  Building,
  User
} from "lucide-react";

const Stakeholders = () => {
  const [stakeholders, setStakeholders] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    transaction_id: "",
    name: "",
    role: "buyer",
    email: "",
    phone: ""
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("tc_token");
      const headers = { Authorization: `Bearer ${token}` };

      const [shRes, txRes] = await Promise.all([
        axios.get(`${API}/stakeholders`, { headers, withCredentials: true }),
        axios.get(`${API}/transactions`, { headers, withCredentials: true })
      ]);

      setStakeholders(shRes.data);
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

  const handleCreateStakeholder = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("tc_token");
      await axios.post(`${API}/stakeholders`, formData, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setIsDialogOpen(false);
      setFormData({ transaction_id: "", name: "", role: "buyer", email: "", phone: "" });
      fetchData();
    } catch (error) {
      console.error("Failed to create stakeholder:", error);
    }
  };

  const filteredStakeholders = stakeholders.filter((sh) =>
    sh.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sh.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sh.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const roleColors = {
    buyer: "ingenuity",
    seller: "legacy",
    agent: "blue-500",
    lender: "purple-500",
    title: "orange-500",
    attorney: "red-500",
    inspector: "cyan-500",
    appraiser: "pink-500"
  };

  const roles = [
    { value: "buyer", label: "Buyer" },
    { value: "seller", label: "Seller" },
    { value: "agent", label: "Agent" },
    { value: "lender", label: "Lender" },
    { value: "title", label: "Title Company" },
    { value: "attorney", label: "Attorney" },
    { value: "inspector", label: "Inspector" },
    { value: "appraiser", label: "Appraiser" }
  ];

  // Group stakeholders by transaction
  const groupedStakeholders = filteredStakeholders.reduce((acc, sh) => {
    const tx = transactions.find(t => t.transaction_id === sh.transaction_id);
    const key = tx?.property_address || "Unassigned";
    if (!acc[key]) acc[key] = [];
    acc[key].push(sh);
    return acc;
  }, {});

  if (loading) {
    return (
      <DashboardLayout title="Stakeholders">
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-ingenuity border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Stakeholder Hub" subtitle="Manage and communicate with all transaction parties">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
          <Input
            placeholder="Search stakeholders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-dark pl-11"
            data-testid="search-stakeholders-input"
          />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="btn-primary gap-2" data-testid="add-stakeholder-btn">
              <Plus className="w-4 h-4" />
              Add Stakeholder
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-surface border-execution max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading text-xl">Add Stakeholder</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateStakeholder} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label className="text-gray-400 text-sm font-mono uppercase">Transaction</Label>
                <Select
                  value={formData.transaction_id}
                  onValueChange={(v) => setFormData({ ...formData, transaction_id: v })}
                >
                  <SelectTrigger className="input-dark" data-testid="sh-transaction-select">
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-400 text-sm font-mono uppercase">Name</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="John Smith"
                    className="input-dark"
                    required
                    data-testid="sh-name-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400 text-sm font-mono uppercase">Role</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(v) => setFormData({ ...formData, role: v })}
                  >
                    <SelectTrigger className="input-dark" data-testid="sh-role-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-execution">
                      {roles.map((role) => (
                        <SelectItem key={role.value} value={role.value}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-400 text-sm font-mono uppercase">Email</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="john@example.com"
                  className="input-dark"
                  required
                  data-testid="sh-email-input"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-400 text-sm font-mono uppercase">Phone (Optional)</Label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="(555) 123-4567"
                  className="input-dark"
                  data-testid="sh-phone-input"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" className="btn-secondary flex-1" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="btn-primary flex-1" data-testid="sh-submit-btn">
                  Add Stakeholder
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stakeholders by Transaction */}
      {Object.keys(groupedStakeholders).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(groupedStakeholders).map(([txAddress, shs]) => (
            <Card key={txAddress} className="card-surface">
              <CardHeader className="pb-2">
                <CardTitle className="font-heading flex items-center gap-2 text-lg">
                  <Building className="w-5 h-5 text-ingenuity" />
                  {txAddress}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {shs.map((sh) => (
                    <div
                      key={sh.stakeholder_id}
                      className="p-4 bg-black/30 rounded-lg border border-execution hover:border-ingenuity/30 transition-colors"
                      data-testid={`stakeholder-${sh.stakeholder_id}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-12 h-12 rounded-full bg-${roleColors[sh.role] || "gray-500"}/20 flex items-center justify-center flex-shrink-0`}>
                          <User className={`w-6 h-6 text-${roleColors[sh.role] || "gray-500"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{sh.name}</p>
                          <span className={`inline-block px-2 py-0.5 rounded text-xs font-mono uppercase bg-${roleColors[sh.role] || "gray-500"}/20 text-${roleColors[sh.role] || "gray-500"} mt-1`}>
                            {sh.role}
                          </span>
                        </div>
                      </div>
                      <div className="mt-4 space-y-2">
                        <a
                          href={`mailto:${sh.email}`}
                          className="flex items-center gap-2 text-sm text-gray-400 hover:text-ingenuity transition-colors"
                        >
                          <Mail className="w-4 h-4" />
                          <span className="truncate">{sh.email}</span>
                        </a>
                        {sh.phone && (
                          <a
                            href={`tel:${sh.phone}`}
                            className="flex items-center gap-2 text-sm text-gray-400 hover:text-ingenuity transition-colors"
                          >
                            <Phone className="w-4 h-4" />
                            {sh.phone}
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="card-surface">
          <CardContent className="py-16 text-center">
            <Users className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <h3 className="font-heading text-xl font-bold mb-2">No Stakeholders Found</h3>
            <p className="text-gray-400 mb-6">
              {searchQuery ? "Try adjusting your search" : "Add stakeholders to your transactions"}
            </p>
            {!searchQuery && (
              <Button
                className="btn-primary"
                onClick={() => setIsDialogOpen(true)}
                data-testid="empty-add-stakeholder-btn"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Stakeholder
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </DashboardLayout>
  );
};

export default Stakeholders;
