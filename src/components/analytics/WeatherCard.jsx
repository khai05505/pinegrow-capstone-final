import React from 'react';
import { Card } from '@/components/ui/card';
import { Cloud, CloudRain, Sun, Wind, Droplets } from 'lucide-react';
import { motion } from 'framer-motion';

export default function WeatherCard({ location = 'Kubang Pasu, Kedah' }) {
  // Mock real-time weather data
  const weather = {
    temp: 28,
    condition: 'Partly Cloudy',
    humidity: 72,
    windSpeed: 12,
    rainfall: 2.5,
    icon: Cloud,
  };

  const Icon = weather.icon;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-4 rounded-2xl glass-card overflow-hidden">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Weather</p>
            <p className="text-[10px] text-muted-foreground">{location}</p>
          </div>
          <Icon className="w-6 h-6 text-amber-500 flex-shrink-0" />
        </div>

        <div className="flex items-baseline gap-1 mb-4">
          <p className="text-3xl font-display font-bold text-primary">{weather.temp}°</p>
          <p className="text-sm text-muted-foreground">C</p>
        </div>

        <p className="text-xs font-medium text-foreground mb-3">{weather.condition}</p>

        <div className="grid grid-cols-3 gap-2">
          <div className="bg-primary/5 rounded-xl p-2">
            <div className="flex items-center gap-1 mb-1">
              <Droplets className="w-3 h-3 text-blue-500" />
              <p className="text-[9px] text-muted-foreground">Humidity</p>
            </div>
            <p className="font-display font-bold text-sm text-primary">{weather.humidity}%</p>
          </div>

          <div className="bg-accent/10 rounded-xl p-2">
            <div className="flex items-center gap-1 mb-1">
              <Wind className="w-3 h-3 text-amber-500" />
              <p className="text-[9px] text-muted-foreground">Wind</p>
            </div>
            <p className="font-display font-bold text-sm text-accent">{weather.windSpeed}km/h</p>
          </div>

          <div className="bg-destructive/5 rounded-xl p-2">
            <div className="flex items-center gap-1 mb-1">
              <CloudRain className="w-3 h-3 text-red-500" />
              <p className="text-[9px] text-muted-foreground">Rain</p>
            </div>
            <p className="font-display font-bold text-sm text-destructive">{weather.rainfall}mm</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}