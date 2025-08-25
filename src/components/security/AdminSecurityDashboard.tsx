import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  AlertTriangle, 
  Activity, 
  Database,
  Users,
  Trash2,
  Eye,
  Download,
  RefreshCw,
  Search,
  Filter,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { MatchmakingSecurity } from '@/lib/matchmaking-security';
import { supabase } from '@/lib/supabase';

interface SecurityMetrics {
  total_users: number;
  active_compatibility_results: number;
  expired_records: number;
  high_privacy_users: number;
  audit_events_today: number;
  critical_alerts: number;
}

interface AuditLog {
  id: string;
  user_id: string;
  operation_type: string;
  table_name: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  created_at: string;
  metadata: any;
}

interface SystemHealthMetric {
  table_name: string;
  total_records: number;
  active_records: number;
  expired_records: number;
  successful_connections?: number;
  delivered_results?: number;
}

export const AdminSecurityDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SecurityMetrics | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealthMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilters, setSelectedFilters] = useState({
    severity: '',
    operation_type: '',
    table_name: '',
    date_from: '',
    date_to: ''
  });
  const [cleanupInProgress, setCleanupInProgress] = useState(false);

  useEffect(() => {
    loadSecurityData();
  }, []);

  const loadSecurityData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load security metrics
      await loadMetrics();

      // Load recent audit logs
      await loadAuditLogs();

      // Load system health
      await loadSystemHealth();

    } catch (error) {
      console.error('Failed to load security data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load security data');
    } finally {
      setLoading(false);
    }
  };

  const loadMetrics = async () => {
    // Get privacy compliance dashboard metrics
    const { data: privacyMetrics } = await supabase
      .from('v_privacy_compliance_dashboard')
      .select('*');

    // Get system health metrics
    const { data: healthData } = await supabase
      .from('v_matchmaking_system_health')
      .select('*');

    // Get recent audit count
    const { count: auditCount } = await supabase
      .from('matchmaking_audit_log')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    // Get critical alerts count
    const { count: criticalCount } = await supabase
      .from('matchmaking_audit_log')
      .select('*', { count: 'exact', head: true })
      .eq('severity', 'critical')
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

    setMetrics({
      total_users: privacyMetrics?.length || 0,
      active_compatibility_results: healthData?.find(h => h.table_name === 'anonymous_compatibility_results')?.active_records || 0,
      expired_records: healthData?.reduce((sum, h) => sum + (h.expired_records || 0), 0) || 0,
      high_privacy_users: privacyMetrics?.filter(p => p.privacy_level === 'high_privacy')?.length || 0,
      audit_events_today: auditCount || 0,
      critical_alerts: criticalCount || 0
    });
  };

  const loadAuditLogs = async () => {
    const filters: any = {};
    if (selectedFilters.severity) filters.severity = selectedFilters.severity;
    if (selectedFilters.operation_type) filters.operation_type = selectedFilters.operation_type;
    if (selectedFilters.table_name) filters.table_name = selectedFilters.table_name;
    if (selectedFilters.date_from) filters.date_from = selectedFilters.date_from;
    if (selectedFilters.date_to) filters.date_to = selectedFilters.date_to;

    const logs = await MatchmakingSecurity.queryAuditLogs(filters, 100);
    setAuditLogs(logs);
  };

  const loadSystemHealth = async () => {
    const { data } = await supabase
      .from('v_matchmaking_system_health')
      .select('*');
    
    setSystemHealth(data || []);
  };

  const performCleanup = async () => {
    try {
      setCleanupInProgress(true);
      const result = await MatchmakingSecurity.cleanupAnonymousData();
      
      alert(`Cleanup completed. ${result.cleaned_records} records cleaned.`);
      
      // Reload data after cleanup
      await loadSecurityData();
    } catch (error) {
      console.error('Cleanup failed:', error);
      setError(error instanceof Error ? error.message : 'Cleanup operation failed');
    } finally {
      setCleanupInProgress(false);
    }
  };

  const exportAuditLogs = async () => {
    try {
      const logs = await MatchmakingSecurity.queryAuditLogs(selectedFilters, 10000);
      
      const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `security-audit-logs-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      setError(error instanceof Error ? error.message : 'Export operation failed');
    }
  };

  const getSeverityBadge = (severity: string) => {
    const colors = {
      info: 'bg-blue-500',
      warning: 'bg-yellow-500',
      error: 'bg-red-500',
      critical: 'bg-purple-500'
    };
    
    return (
      <Badge className={`${colors[severity as keyof typeof colors]} text-white`}>
        {severity.toUpperCase()}
      </Badge>
    );
  };

  const getHealthStatus = (metric: SystemHealthMetric) => {
    const expiredRatio = metric.expired_records / Math.max(metric.total_records, 1);
    if (expiredRatio > 0.5) return { status: 'critical', color: 'text-red-600' };
    if (expiredRatio > 0.3) return { status: 'warning', color: 'text-yellow-600' };
    return { status: 'healthy', color: 'text-green-600' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        <span className="ml-2">Loading security dashboard...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Shield className="w-8 h-8 mr-3 text-purple-600" />
            Security Monitoring Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Monitor system security, privacy compliance, and audit trails
          </p>
        </div>
        <div className="flex space-x-2">
          <Button
            onClick={loadSecurityData}
            variant="outline"
            className="flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button
            onClick={exportAuditLogs}
            variant="outline"
            className="flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Logs
          </Button>
          <Button
            onClick={performCleanup}
            disabled={cleanupInProgress}
            className="flex items-center bg-red-600 hover:bg-red-700"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {cleanupInProgress ? 'Cleaning...' : 'Cleanup'}
          </Button>
        </div>
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">{error}</AlertDescription>
        </Alert>
      )}

      {/* Security Metrics Overview */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold">{metrics.total_users.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Activity className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Results</p>
                  <p className="text-2xl font-bold">{metrics.active_compatibility_results.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Database className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Expired Records</p>
                  <p className="text-2xl font-bold">{metrics.expired_records.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Shield className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">High Privacy</p>
                  <p className="text-2xl font-bold">{metrics.high_privacy_users.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-indigo-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Today's Events</p>
                  <p className="text-2xl font-bold">{metrics.audit_events_today.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertTriangle className={`h-8 w-8 ${metrics.critical_alerts > 0 ? 'text-red-600' : 'text-gray-400'}`} />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Critical Alerts</p>
                  <p className={`text-2xl font-bold ${metrics.critical_alerts > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                    {metrics.critical_alerts.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Health */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {systemHealth.map((metric) => {
                const health = getHealthStatus(metric);
                return (
                  <div key={metric.table_name} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                    <div className="flex-1">
                      <div className="font-medium">{metric.table_name.replace(/_/g, ' ')}</div>
                      <div className="text-sm text-gray-500">
                        {metric.total_records} total • {metric.active_records} active • {metric.expired_records} expired
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {health.status === 'healthy' ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : health.status === 'warning' ? (
                        <AlertTriangle className="w-5 h-5 text-yellow-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <span className={`text-sm font-medium ${health.color}`}>
                        {health.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Audit Log Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="w-5 h-5 mr-2" />
              Audit Log Filters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Severity</label>
                <select
                  value={selectedFilters.severity}
                  onChange={(e) => setSelectedFilters(prev => ({ ...prev, severity: e.target.value }))}
                  className="w-full p-2 border rounded-md text-sm"
                >
                  <option value="">All Severities</option>
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Operation</label>
                <select
                  value={selectedFilters.operation_type}
                  onChange={(e) => setSelectedFilters(prev => ({ ...prev, operation_type: e.target.value }))}
                  className="w-full p-2 border rounded-md text-sm"
                >
                  <option value="">All Operations</option>
                  <option value="INSERT">Insert</option>
                  <option value="UPDATE">Update</option>
                  <option value="DELETE">Delete</option>
                  <option value="SELECT">Select</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Date From</label>
                <input
                  type="date"
                  value={selectedFilters.date_from}
                  onChange={(e) => setSelectedFilters(prev => ({ ...prev, date_from: e.target.value }))}
                  className="w-full p-2 border rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Date To</label>
                <input
                  type="date"
                  value={selectedFilters.date_to}
                  onChange={(e) => setSelectedFilters(prev => ({ ...prev, date_to: e.target.value }))}
                  className="w-full p-2 border rounded-md text-sm"
                />
              </div>
            </div>

            <Button onClick={loadAuditLogs} className="w-full">
              <Search className="w-4 h-4 mr-2" />
              Apply Filters
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Audit Logs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Eye className="w-5 h-5 mr-2" />
              Audit Logs
            </div>
            <Badge variant="outline">{auditLogs.length} entries</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {auditLogs.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                No audit logs found for the selected criteria
              </div>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between p-3 border rounded-md hover:bg-gray-50">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <span className="font-medium">{log.operation_type}</span>
                      <Badge variant="outline" className="text-xs">
                        {log.table_name}
                      </Badge>
                      {getSeverityBadge(log.severity)}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      User: {log.user_id?.slice(0, 8)}... • {new Date(log.created_at).toLocaleString()}
                    </div>
                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <div className="text-xs text-gray-400 mt-1">
                        {JSON.stringify(log.metadata, null, 2).slice(0, 100)}...
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};