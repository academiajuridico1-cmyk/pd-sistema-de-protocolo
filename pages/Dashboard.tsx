import React from 'react';
import { Protocol } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FileText, Clock, CheckCircle, XCircle } from 'lucide-react';

interface DashboardProps {
  protocols: Protocol[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export const Dashboard: React.FC<DashboardProps> = ({ protocols }) => {
  const stats = {
    pending: protocols.filter(p => p.status === 'Pendente').length,
    inProgress: protocols.filter(p => p.status === 'Em Andamento').length,
    concluded: protocols.filter(p => p.status === 'Concluido').length,
    cancelled: protocols.filter(p => p.status === 'Cancelado').length,
  };

  const pieData = [
    { name: 'Pendente', value: stats.pending },
    { name: 'Em Andamento', value: stats.inProgress },
    { name: 'Concluído', value: stats.concluded },
    { name: 'Cancelado', value: stats.cancelled },
  ];

  const barData = [
    { name: 'Jan', docs: 4 },
    { name: 'Fev', docs: 7 },
    { name: 'Mar', docs: 2 },
    { name: 'Abr', docs: 10 },
    { name: 'Mai', docs: 6 },
    { name: 'Jun', docs: 5 },
  ];

  const StatCard = ({ title, count, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="text-3xl font-bold mt-1">{count}</h3>
      </div>
      <div className={`p-4 rounded-full ${color} bg-opacity-10 text-${color.replace('bg-', '')}`}>
        <Icon size={24} className={color.replace('bg-', 'text-')} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Pendentes" count={stats.pending} icon={Clock} color="bg-yellow-500" />
        <StatCard title="Em Andamento" count={stats.inProgress} icon={FileText} color="bg-blue-500" />
        <StatCard title="Concluídos" count={stats.concluded} icon={CheckCircle} color="bg-green-500" />
        <StatCard title="Cancelados" count={stats.cancelled} icon={XCircle} color="bg-red-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Visão Geral dos Protocolos</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
             </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Protocolos por Mês (Semestral)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="docs" fill="#4F46E5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};