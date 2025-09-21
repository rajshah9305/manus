import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileText, 
  User, 
  Sparkles,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink
} from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { toast } from 'sonner';

const GenerationProgress = ({ progress, status, isGenerating, generatedFiles }) => {
  const [expandedItems, setExpandedItems] = useState(new Set());
  const [autoScroll, setAutoScroll] = useState(true);
  const scrollAreaRef = useRef(null);
  const bottomRef = useRef(null);

  // Auto-scroll to bottom when new progress items are added
  useEffect(() => {
    if (autoScroll && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [progress, autoScroll]);

  const toggleExpanded = (itemId) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const getProgressIcon = (type) => {
    switch (type) {
      case 'success':
        return CheckCircle2;
      case 'error':
        return AlertCircle;
      case 'file':
        return FileText;
      case 'info':
      default:
        return Clock;
    }
  };

  const getProgressColor = (type) => {
    switch (type) {
      case 'success':
        return 'text-green-600';
      case 'error':
        return 'text-destructive';
      case 'file':
        return 'text-blue-600';
      case 'info':
      default:
        return 'text-muted-foreground';
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-600">Completed</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      case 'generating':
        return <Badge variant="secondary">Generating...</Badge>;
      case 'parsing':
        return <Badge variant="secondary">Parsing...</Badge>;
      default:
        return <Badge variant="outline">In Progress</Badge>;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Sparkles className={`w-5 h-5 ${isGenerating ? 'animate-pulse text-primary' : 'text-muted-foreground'}`} />
              <span>Generation Progress</span>
            </CardTitle>
            <CardDescription>
              Real-time updates from AI agents working on your project
            </CardDescription>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>

      <CardContent>
        {/* Progress Summary */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{progress.length}</div>
            <div className="text-sm text-muted-foreground">Events</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{generatedFiles.length}</div>
            <div className="text-sm text-muted-foreground">Files</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {progress.filter(p => p.type === 'success').length}
            </div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </div>
        </div>

        {/* Progress Timeline */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Activity Timeline</h4>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAutoScroll(!autoScroll)}
                className="text-xs"
              >
                Auto-scroll: {autoScroll ? 'On' : 'Off'}
              </Button>
            </div>
          </div>

          <ScrollArea className="h-[400px] w-full border rounded-lg p-4" ref={scrollAreaRef}>
            {progress.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Waiting for generation to start...</p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {progress.map((item, index) => {
                    const Icon = getProgressIcon(item.type);
                    const isExpanded = expandedItems.has(item.id);
                    const hasExpandableContent = item.output || item.data || item.agent;

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="border rounded-lg p-3 bg-card"
                      >
                        <div className="flex items-start space-x-3">
                          <Icon className={`w-5 h-5 mt-0.5 ${getProgressColor(item.type)}`} />
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium">{item.message}</p>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-muted-foreground">
                                  {formatTimestamp(item.timestamp)}
                                </span>
                                {hasExpandableContent && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => toggleExpanded(item.id)}
                                    className="w-6 h-6 p-0"
                                  >
                                    {isExpanded ? (
                                      <ChevronUp className="w-3 h-3" />
                                    ) : (
                                      <ChevronDown className="w-3 h-3" />
                                    )}
                                  </Button>
                                )}
                              </div>
                            </div>

                            {/* Agent and Task Info */}
                            {item.agent && (
                              <div className="flex items-center space-x-2 mt-1">
                                <User className="w-3 h-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                  {item.agent}
                                </span>
                                {item.task && (
                                  <Badge variant="outline" className="text-xs">
                                    {item.task}
                                  </Badge>
                                )}
                              </div>
                            )}

                            {/* File Info */}
                            {item.filename && (
                              <div className="flex items-center space-x-2 mt-1">
                                <FileText className="w-3 h-3 text-muted-foreground" />
                                <span className="text-xs font-mono bg-muted px-2 py-1 rounded">
                                  {item.filename}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => copyToClipboard(item.filename)}
                                  className="w-6 h-6 p-0"
                                >
                                  <Copy className="w-3 h-3" />
                                </Button>
                              </div>
                            )}

                            {/* Expandable Content */}
                            {hasExpandableContent && (
                              <Collapsible open={isExpanded}>
                                <CollapsibleContent className="mt-3">
                                  <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                                    {item.output && (
                                      <div>
                                        <h5 className="text-xs font-medium text-muted-foreground mb-1">
                                          Output Preview
                                        </h5>
                                        <p className="text-xs font-mono bg-background p-2 rounded border">
                                          {item.output}
                                        </p>
                                      </div>
                                    )}
                                    
                                    {item.data && (
                                      <div>
                                        <h5 className="text-xs font-medium text-muted-foreground mb-1">
                                          Data
                                        </h5>
                                        <pre className="text-xs font-mono bg-background p-2 rounded border overflow-x-auto">
                                          {JSON.stringify(item.data, null, 2)}
                                        </pre>
                                      </div>
                                    )}
                                  </div>
                                </CollapsibleContent>
                              </Collapsible>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                <div ref={bottomRef} />
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Generated Files Summary */}
        {generatedFiles.length > 0 && (
          <div className="mt-6">
            <h4 className="font-medium mb-3">Generated Files ({generatedFiles.length})</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {generatedFiles.slice(-6).map((file) => (
                <div
                  key={file.id}
                  className="flex items-center space-x-2 bg-muted/50 rounded-lg p-2"
                >
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-mono flex-1 truncate">
                    {file.filename}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(file.filename)}
                    className="w-6 h-6 p-0"
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              ))}
              {generatedFiles.length > 6 && (
                <div className="text-xs text-muted-foreground text-center py-2">
                  +{generatedFiles.length - 6} more files...
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default GenerationProgress;
