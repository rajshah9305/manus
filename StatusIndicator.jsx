import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wifi, 
  WifiOff, 
  Server, 
  ServerCrash, 
  AlertTriangle, 
  CheckCircle2,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const StatusIndicator = ({ status, isConnected, isServerHealthy, error }) => {
  // Don't show if everything is normal
  if (isConnected && isServerHealthy && !error && status === 'idle') {
    return null;
  }

  const getStatusConfig = () => {
    if (error) {
      return {
        icon: AlertTriangle,
        message: error,
        bgColor: 'bg-destructive/10',
        borderColor: 'border-destructive/20',
        textColor: 'text-destructive',
        iconColor: 'text-destructive'
      };
    }

    if (!isServerHealthy) {
      return {
        icon: ServerCrash,
        message: 'Backend server is not responding. Please check your connection or try again later.',
        bgColor: 'bg-destructive/10',
        borderColor: 'border-destructive/20',
        textColor: 'text-destructive',
        iconColor: 'text-destructive'
      };
    }

    if (!isConnected) {
      return {
        icon: WifiOff,
        message: 'Real-time connection lost. You can still use the application, but live updates may be delayed.',
        bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
        borderColor: 'border-yellow-200 dark:border-yellow-800',
        textColor: 'text-yellow-800 dark:text-yellow-200',
        iconColor: 'text-yellow-600 dark:text-yellow-400'
      };
    }

    if (status === 'generating' || status === 'parsing') {
      return {
        icon: Server,
        message: 'AI agents are working on your project. This may take a few minutes.',
        bgColor: 'bg-blue-50 dark:bg-blue-900/20',
        borderColor: 'border-blue-200 dark:border-blue-800',
        textColor: 'text-blue-800 dark:text-blue-200',
        iconColor: 'text-blue-600 dark:text-blue-400'
      };
    }

    return null;
  };

  const statusConfig = getStatusConfig();

  if (!statusConfig) {
    return null;
  }

  const { icon: Icon, message, bgColor, borderColor, textColor, iconColor } = statusConfig;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -50 }}
        transition={{ duration: 0.3 }}
        className={`fixed top-16 left-0 right-0 z-40 mx-4 mt-4`}
      >
        <div className={`max-w-4xl mx-auto ${bgColor} ${borderColor} border rounded-lg p-4 shadow-lg backdrop-blur-sm`}>
          <div className="flex items-start space-x-3">
            <Icon className={`w-5 h-5 mt-0.5 ${iconColor} flex-shrink-0`} />
            
            <div className="flex-1 min-w-0">
              <p className={`text-sm ${textColor} font-medium`}>
                {message}
              </p>
              
              {/* Additional actions based on status */}
              {!isServerHealthy && (
                <div className="mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.reload()}
                    className="text-xs"
                  >
                    Refresh Page
                  </Button>
                </div>
              )}
            </div>

            {/* Dismiss button for errors */}
            {error && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  // This would need to be handled by parent component
                  // For now, just hide the indicator
                }}
                className="w-6 h-6 p-0 flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default StatusIndicator;
