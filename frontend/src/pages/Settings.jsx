import { useState } from "react";
import { useAuth } from "../App";
import DashboardLayout from "../components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { Separator } from "../components/ui/separator";
import {
  User,
  Bell,
  Shield,
  Palette,
  Mail,
  Smartphone,
  Save,
  CheckCircle
} from "lucide-react";

const Settings = () => {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    deadlineReminders: true,
    riskAlerts: true,
    weeklyReports: true,
    darkMode: true
  });

  const handleSave = () => {
    // Mock save
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <DashboardLayout title="Settings" subtitle="Manage your account and notification preferences">
      <div className="max-w-3xl space-y-6">
        {/* Profile Section */}
        <Card className="card-surface">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <User className="w-5 h-5 text-ingenuity" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-execution flex items-center justify-center">
                {user?.picture ? (
                  <img src={user.picture} alt={user.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-ingenuity">{user?.name?.charAt(0) || "U"}</span>
                )}
              </div>
              <div>
                <h3 className="font-heading font-bold text-xl">{user?.name || "User"}</h3>
                <p className="text-gray-400">{user?.email}</p>
                <p className="text-sm text-gray-500 font-mono capitalize mt-1">{user?.role || "Agent"}</p>
              </div>
            </div>
            
            <Separator className="bg-execution" />
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-400 text-sm font-mono uppercase">Display Name</Label>
                <Input defaultValue={user?.name} className="input-dark" data-testid="settings-name-input" />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-400 text-sm font-mono uppercase">Email</Label>
                <Input defaultValue={user?.email} className="input-dark" disabled data-testid="settings-email-input" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="card-surface">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <Bell className="w-5 h-5 text-legacy" />
              Notification Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-sm text-gray-500">Receive updates via email</p>
                </div>
              </div>
              <Switch
                checked={settings.emailNotifications}
                onCheckedChange={(v) => setSettings({ ...settings, emailNotifications: v })}
                data-testid="settings-email-notifications"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="font-medium">SMS Notifications</p>
                  <p className="text-sm text-gray-500">Receive urgent alerts via SMS</p>
                </div>
              </div>
              <Switch
                checked={settings.smsNotifications}
                onCheckedChange={(v) => setSettings({ ...settings, smsNotifications: v })}
                data-testid="settings-sms-notifications"
              />
            </div>
            
            <Separator className="bg-execution" />
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Deadline Reminders</p>
                <p className="text-sm text-gray-500">48h, 24h, and 1h alerts</p>
              </div>
              <Switch
                checked={settings.deadlineReminders}
                onCheckedChange={(v) => setSettings({ ...settings, deadlineReminders: v })}
                data-testid="settings-deadline-reminders"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Risk Alerts</p>
                <p className="text-sm text-gray-500">Real-time threat notifications</p>
              </div>
              <Switch
                checked={settings.riskAlerts}
                onCheckedChange={(v) => setSettings({ ...settings, riskAlerts: v })}
                data-testid="settings-risk-alerts"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Weekly Reports</p>
                <p className="text-sm text-gray-500">Summary of transaction activity</p>
              </div>
              <Switch
                checked={settings.weeklyReports}
                onCheckedChange={(v) => setSettings({ ...settings, weeklyReports: v })}
                data-testid="settings-weekly-reports"
              />
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="card-surface">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <Palette className="w-5 h-5 text-blue-500" />
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Dark Mode</p>
                <p className="text-sm text-gray-500">Use dark theme interface</p>
              </div>
              <Switch
                checked={settings.darkMode}
                onCheckedChange={(v) => setSettings({ ...settings, darkMode: v })}
                data-testid="settings-dark-mode"
              />
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="card-surface">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <Shield className="w-5 h-5 text-red-500" />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Two-Factor Authentication</p>
                <p className="text-sm text-gray-500">Add an extra layer of security</p>
              </div>
              <Button variant="outline" className="btn-secondary" data-testid="settings-2fa-btn">
                Enable 2FA
              </Button>
            </div>
            <Separator className="bg-execution" />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Change Password</p>
                <p className="text-sm text-gray-500">Update your account password</p>
              </div>
              <Button variant="outline" className="btn-secondary" data-testid="settings-password-btn">
                Change
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end gap-4">
          {saved && (
            <div className="flex items-center gap-2 text-ingenuity">
              <CheckCircle className="w-5 h-5" />
              <span>Settings saved!</span>
            </div>
          )}
          <Button onClick={handleSave} className="btn-primary gap-2" data-testid="settings-save-btn">
            <Save className="w-4 h-4" />
            Save Changes
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
