import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API } from "../App";
import DashboardLayout from "../components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Progress } from "../components/ui/progress";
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
  Plus,
  Search,
  Filter,
  Building,
  Calendar,
  DollarSign,
  ChevronRight
} from "lucide-react";

const Transactions = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    property_address: "",
    buyer_name: "",
    seller_name: "",
    listing_price: "",
    closing_date: "",
    status: "pending"
  });

  const fetchTransactions = async () => {
    try {
      const token = localStorage.getItem("tc_token");
      const response = await axios.get(`${API}/transactions`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setTransactions(response.data);
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleCreateTransaction = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("tc_token");
      await axios.post(`${API}/transactions`, {
        ...formData,
        listing_price: parseFloat(formData.listing_price)
      }, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setIsDialogOpen(false);
      setFormData({
        property_address: "",
        buyer_name: "",
        seller_name: "",
        listing_price: "",
        closing_date: "",
        status: "pending"
      });
      fetchTransactions();
    } catch (error) {
      console.error("Failed to create transaction:", error);
    }
  };

  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = tx.property_address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.buyer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.seller_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || tx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const riskColors = {
    low: "#00FF44",
    medium: "#F2C84B",
    high: "#F97316",
    critical: "#EF4444"
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <DashboardLayout title="Transactions">
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-ingenuity border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Transactions" subtitle="Manage and monitor all real estate transactions">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
          <Input
            placeholder="Search by address, buyer, or seller..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-dark pl-11"
            data-testid="search-transactions-input"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48 input-dark" data-testid="status-filter-select">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent className="bg-surface border-execution">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="at_risk">At Risk</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="btn-primary gap-2" data-testid="create-transaction-btn">
              <Plus className="w-4 h-4" />
              New Transaction
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-surface border-execution max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading text-xl">Create New Transaction</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateTransaction} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label className="text-gray-400 text-sm font-mono uppercase">Property Address</Label>
                <Input
                  value={formData.property_address}
                  onChange={(e) => setFormData({ ...formData, property_address: e.target.value })}
                  placeholder="123 Main St, City, State 12345"
                  className="input-dark"
                  required
                  data-testid="tx-property-address-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-400 text-sm font-mono uppercase">Buyer Name</Label>
                  <Input
                    value={formData.buyer_name}
                    onChange={(e) => setFormData({ ...formData, buyer_name: e.target.value })}
                    placeholder="John Doe"
                    className="input-dark"
                    required
                    data-testid="tx-buyer-name-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400 text-sm font-mono uppercase">Seller Name</Label>
                  <Input
                    value={formData.seller_name}
                    onChange={(e) => setFormData({ ...formData, seller_name: e.target.value })}
                    placeholder="Jane Smith"
                    className="input-dark"
                    required
                    data-testid="tx-seller-name-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-400 text-sm font-mono uppercase">Listing Price</Label>
                  <Input
                    type="number"
                    value={formData.listing_price}
                    onChange={(e) => setFormData({ ...formData, listing_price: e.target.value })}
                    placeholder="500000"
                    className="input-dark"
                    required
                    data-testid="tx-listing-price-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400 text-sm font-mono uppercase">Closing Date</Label>
                  <Input
                    type="date"
                    value={formData.closing_date}
                    onChange={(e) => setFormData({ ...formData, closing_date: e.target.value })}
                    className="input-dark"
                    required
                    data-testid="tx-closing-date-input"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="btn-secondary flex-1"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="btn-primary flex-1" data-testid="tx-submit-btn">
                  Create Transaction
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Transactions List */}
      {filteredTransactions.length > 0 ? (
        <div className="space-y-4">
          {filteredTransactions.map((tx) => (
            <Card
              key={tx.transaction_id}
              className="card-surface cursor-pointer hover:border-ingenuity/50 transition-all"
              onClick={() => navigate(`/transactions/${tx.transaction_id}`)}
              data-testid={`tx-card-${tx.transaction_id}`}
            >
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-ingenuity/10 flex items-center justify-center flex-shrink-0">
                      <Building className="w-6 h-6 text-ingenuity" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-lg">{tx.property_address}</h3>
                      <p className="text-gray-400 text-sm mt-1">
                        {tx.buyer_name} → {tx.seller_name}
                      </p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="flex items-center gap-1 text-sm text-gray-500">
                          <DollarSign className="w-4 h-4" />
                          {formatCurrency(tx.listing_price)}
                        </span>
                        <span className="flex items-center gap-1 text-sm text-gray-500">
                          <Calendar className="w-4 h-4" />
                          {new Date(tx.closing_date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm text-gray-400 mb-1">Health Score</p>
                      <div className="flex items-center gap-2">
                        <Progress
                          value={tx.health_score}
                          className="w-24 h-2"
                        />
                        <span className="font-mono font-bold">{tx.health_score}%</span>
                      </div>
                    </div>
                    <span className={`status-badge status-${tx.risk_level}`}>
                      {tx.risk_level}
                    </span>
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="card-surface">
          <CardContent className="py-16 text-center">
            <Building className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <h3 className="font-heading text-xl font-bold mb-2">No Transactions Found</h3>
            <p className="text-gray-400 mb-6">
              {searchQuery || statusFilter !== "all"
                ? "Try adjusting your search or filter"
                : "Create your first transaction to get started"}
            </p>
            {!searchQuery && statusFilter === "all" && (
              <Button
                className="btn-primary"
                onClick={() => setIsDialogOpen(true)}
                data-testid="empty-create-transaction-btn"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Transaction
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </DashboardLayout>
  );
};

export default Transactions;
