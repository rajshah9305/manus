import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Sun, 
  Moon, 
  Wifi, 
  WifiOff, 
  Server, 
  ServerCrash,
  Github,
  ExternalLink
} from 'lucide-react';

const Header = ({ isConnected, isServerHealthy, socketState }) => {
  const { theme, setTheme } = useTheme();

  const getConnectionStatus = () => {
    if (!isServerHealthy) {
      return {
        icon: ServerCrash,
        text: 'Server Offline',
        variant: 'destructive'
      };
    }
    
    if (!isConnected) {
      return {
        icon: WifiOff,
        text: 'Disconnected',
        variant: 'secondary'
      };
    }
    
    return {
      icon: Wifi,
      text: 'Connected',
      variant: 'default'
    };
  };

  const connectionStatus = getConnectionStatus();
  const StatusIcon = connectionStatus.icon;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Logo and Title */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <svg
                className="w-5 h-5 text-primary-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold">AI Code Gen</h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Powered by CrewAI & Gemini
              </p>
            </div>
          </div>
        </div>

        {/* Status and Controls */}
        <div className="flex items-center space-x-4">
          
          {/* Connection Status */}
          <div className="flex items-center space-x-2">
            <Badge variant={connectionStatus.variant} className="flex items-center space-x-1">
              <StatusIcon className="w-3 h-3" />
              <span className="hidden sm:inline">{connectionStatus.text}</span>
            </Badge>
            
            {/* Socket Info (Debug) */}
            {socketState?.socketId && (
              <Badge variant="outline" className="hidden md:flex items-center space-x-1 font-mono text-xs">
                <Server className="w-3 h-3" />
                <span>{socketState.socketId.slice(0, 8)}...</span>
              </Badge>
            )}
          </div>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-9 h-9 p-0"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {/* GitHub Link */}
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="w-9 h-9 p-0"
          >
            <a
              href="https://github.com/rajshah9305/newcrewsssaigemini"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github className="h-4 w-4" />
              <span className="sr-only">View on GitHub</span>
            </a>
          </Button>

          {/* Documentation Link */}
          <Button
            variant="outline"
            size="sm"
            asChild
            className="hidden sm:flex"
          >
            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Docs
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
