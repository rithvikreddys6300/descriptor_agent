import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { teamsAPI, billingAPI } from '../../utils/api';
import { 
  ChartBarIcon, 
  CreditCardIcon, 
  CalendarIcon,
  ArrowLeftIcon 
} from '@heroicons/react/24/outline';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];

const BillingOverview = () => {
  const { teamId } = useParams();
  const [team, setTeam] = useState(null);
  const [usage, setUsage] = useState([]);
  const [memberBreakdown, setMemberBreakdown] = useState([]);
  const [currentUsage, setCurrentUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState('current_month');

  useEffect(() => {
    loadData();
  }, [teamId, dateRange]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load team info
      const teamResponse = await teamsAPI.getTeam(teamId);
      setTeam(teamResponse.data);

      if (dateRange === 'current_month') {
        // Load current month usage
        const currentResponse = await billingAPI.getCurrentUsage(teamId);
        setCurrentUsage(currentResponse.data);
        setUsage(currentResponse.data.usage);
      } else {
        // Load usage for specific date range
        const { startDate, endDate } = getDateRange(dateRange);
        const usageResponse = await billingAPI.getUsage(teamId, startDate, endDate);
        setUsage(usageResponse.data.usage);
        setCurrentUsage(usageResponse.data);

        // Load member breakdown for billing admins
        if (teamResponse.data.user_role === 'admin' || teamResponse.data.user_role === 'billing') {
          const breakdownResponse = await billingAPI.getMemberUsage(teamId, startDate, endDate);
          setMemberBreakdown(breakdownResponse.data.member_breakdown);
        }
      }
    } catch (err) {
      setError('Failed to load billing data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getDateRange = (range) => {
    const now = new Date();
    let startDate, endDate;

    switch (range) {
      case 'last_30_days':
        endDate = new Date();
        startDate = new Date(now.setDate(now.getDate() - 30));
        break;
      case 'last_3_months':
        endDate = new Date();
        startDate = new Date(now.setMonth(now.getMonth() - 3));
        break;
      default:
        // current_month
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    }

    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    };
  };

  const formatCurrency = (cents) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(cents / 100);
  };

  const prepareChartData = () => {
    if (!usage || usage.length === 0) return [];
    
    // Group usage by service type for pie chart
    const serviceUsage = usage.reduce((acc, item) => {
      const existing = acc.find(x => x.service_type === item.service_type);
      if (existing) {
        existing.total_cost_cents += parseInt(item.total_cost_cents);
      } else {
        acc.push({
          service_type: item.service_type,
          total_cost_cents: parseInt(item.total_cost_cents),
          unit: item.unit
        });
      }
      return acc;
    }, []);

    return serviceUsage.map(item => ({
      name: item.service_type.replace('_', ' ').toUpperCase(),
      value: item.total_cost_cents,
      cost: formatCurrency(item.total_cost_cents)
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const chartData = prepareChartData();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4">
            <Link
              to={`/teams/${teamId}`}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {team?.name} - Billing Overview
              </h1>
              <p className="text-sm text-gray-600">
                Track usage and costs for your team
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Date Range Selector */}
        <div className="mb-6">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="block w-48 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="current_month">Current Month</option>
            <option value="last_30_days">Last 30 Days</option>
            <option value="last_3_months">Last 3 Months</option>
          </select>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CreditCardIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Cost
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {formatCurrency(currentUsage?.total_cost_cents || 0)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Services Used
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {usage?.length || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CalendarIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Period
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {dateRange.replace('_', ' ').toUpperCase()}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Usage Charts */}
        {chartData.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Usage by Service Type
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Service Breakdown
              </h3>
              <div className="space-y-4">
                {chartData.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div 
                        className="w-4 h-4 rounded-full mr-3"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-sm font-medium text-gray-900">
                        {item.name}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {item.cost}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Member Breakdown (Admin/Billing only) */}
        {memberBreakdown.length > 0 && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Member Usage Breakdown
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Member
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Services
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Cost
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {memberBreakdown.map((member) => (
                      <tr key={member.user_id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {member.first_name} {member.last_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {member.email}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            {member.services.map((service, idx) => (
                              <div key={idx} className="text-sm text-gray-900">
                                {service.service_type}: {service.total_usage} {service.unit}
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(member.total_cost_cents)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {(!usage || usage.length === 0) && (
          <div className="text-center py-12">
            <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No usage data</h3>
            <p className="mt-1 text-sm text-gray-500">
              No usage has been recorded for the selected period.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BillingOverview;
