import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ExternalLink, 
  Download, 
  Copy, 
  FileText, 
  Eye, 
  Code, 
  RotateCcw,
  CheckCircle2,
  Folder,
  Globe
} from 'lucide-react';
import { toast } from 'sonner';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

const ResultsPanel = ({ sessionId, previewUrl, generatedFiles, getPreviewUrl, onReset }) => {
  const [activeTab, setActiveTab] = useState('preview');

  const handlePreviewClick = () => {
    if (previewUrl) {
      window.open(previewUrl, '_blank', 'noopener,noreferrer');
    } else {
      toast.error('Preview not available yet');
    }
  };

  const handleDownload = () => {
    // Create a download link for the generated files
    const downloadUrl = getPreviewUrl('download.zip');
    if (downloadUrl) {
      window.open(downloadUrl, '_blank');
    } else {
      toast.error('Download not available');
    }
  };

  const copySessionId = () => {
    navigator.clipboard.writeText(sessionId);
    toast.success('Session ID copied to clipboard');
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'js':
      case 'jsx':
      case 'ts':
      case 'tsx':
      case 'py':
        return Code;
      case 'html':
      case 'css':
      case 'md':
        return FileText;
      case 'json':
      case 'yml':
      case 'yaml':
        return FileText;
      default:
        return FileText;
    }
  };

  const getFileType = (filename) => {
    if (filename.includes('frontend') || filename.includes('src') || filename.endsWith('.jsx') || filename.endsWith('.tsx')) {
      return 'Frontend';
    }
    if (filename.includes('backend') || filename.endsWith('.py') || filename.includes('api')) {
      return 'Backend';
    }
    if (filename.includes('docker') || filename.includes('compose') || filename.endsWith('.yml')) {
      return 'DevOps';
    }
    if (filename.endsWith('.md') || filename.endsWith('.txt')) {
      return 'Documentation';
    }
    return 'Config';
  };

  const groupFilesByType = (files) => {
    const groups = {};
    files.forEach(file => {
      const type = getFileType(file.filename);
      if (!groups[type]) {
        groups[type] = [];
      }
      groups[type].push(file);
    });
    return groups;
  };

  const fileGroups = groupFilesByType(generatedFiles);

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span>Generation Complete!</span>
            </CardTitle>
            <CardDescription>
              Your application has been generated successfully
            </CardDescription>
          </div>
          
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="font-mono text-xs">
              {sessionId.slice(0, 8)}...
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={copySessionId}
              className="w-8 h-8 p-0"
            >
              <Copy className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="preview" className="flex items-center space-x-2">
              <Eye className="w-4 h-4" />
              <span>Preview</span>
            </TabsTrigger>
            <TabsTrigger value="files" className="flex items-center space-x-2">
              <Folder className="w-4 h-4" />
              <span>Files ({generatedFiles.length})</span>
            </TabsTrigger>
            <TabsTrigger value="deploy" className="flex items-center space-x-2">
              <Globe className="w-4 h-4" />
              <span>Deploy</span>
            </TabsTrigger>
          </TabsList>

          {/* Preview Tab */}
          <TabsContent value="preview" className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-6 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Eye className="w-8 h-8 text-primary" />
              </div>
              
              <h3 className="text-lg font-semibold mb-2">Live Preview Ready</h3>
              <p className="text-muted-foreground mb-6">
                Your application is ready to preview. Click below to open it in a new tab.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  onClick={handlePreviewClick}
                  disabled={!previewUrl}
                  className="flex items-center space-x-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Preview</span>
                </Button>
                
                <Button
                  variant="outline"
                  onClick={handleDownload}
                  className="flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Code</span>
                </Button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Object.entries(fileGroups).map(([type, files]) => (
                <div key={type} className="text-center bg-card border rounded-lg p-3">
                  <div className="text-lg font-bold text-primary">{files.length}</div>
                  <div className="text-sm text-muted-foreground">{type} Files</div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Files Tab */}
          <TabsContent value="files" className="space-y-4">
            <ScrollArea className="h-[400px] w-full">
              <div className="space-y-4">
                {Object.entries(fileGroups).map(([type, files]) => (
                  <div key={type}>
                    <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center">
                      <Folder className="w-4 h-4 mr-2" />
                      {type} ({files.length} files)
                    </h4>
                    
                    <div className="space-y-2 ml-6">
                      {files.map((file) => {
                        const FileIcon = getFileIcon(file.filename);
                        return (
                          <motion.div
                            key={file.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center justify-between bg-card border rounded-lg p-3"
                          >
                            <div className="flex items-center space-x-3 flex-1 min-w-0">
                              <FileIcon className="w-4 h-4 text-muted-foreground" />
                              <div className="flex-1 min-w-0">
                                <p className="font-mono text-sm truncate">{file.filename}</p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(file.timestamp).toLocaleString()}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline" className="text-xs">
                                {getFileType(file.filename)}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  navigator.clipboard.writeText(file.filename);
                                  toast.success('Filename copied');
                                }}
                                className="w-8 h-8 p-0"
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Deploy Tab */}
          <TabsContent value="deploy" className="space-y-4">
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="font-medium mb-2">Deployment Options</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Your application is containerized and ready for deployment to various platforms.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <div className="font-medium">Vercel</div>
                      <div className="text-xs text-muted-foreground">Frontend deployment</div>
                    </div>
                  </Button>
                  
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <div className="font-medium">Railway</div>
                      <div className="text-xs text-muted-foreground">Full-stack deployment</div>
                    </div>
                  </Button>
                  
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <div className="font-medium">Docker</div>
                      <div className="text-xs text-muted-foreground">Local development</div>
                    </div>
                  </Button>
                  
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <div className="font-medium">AWS/GCP</div>
                      <div className="text-xs text-muted-foreground">Cloud deployment</div>
                    </div>
                  </Button>
                </div>
              </div>

              <div className="bg-card border rounded-lg p-4">
                <h4 className="font-medium mb-2">Quick Start Commands</h4>
                <div className="space-y-2 text-sm font-mono bg-muted/50 p-3 rounded">
                  <div># Clone and run locally</div>
                  <div>docker-compose up -d</div>
                  <div className="mt-2"># Or run separately</div>
                  <div>cd frontend && npm run dev</div>
                  <div>cd backend && uvicorn app:app --reload</div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-6 border-t">
          <Button
            onClick={handlePreviewClick}
            disabled={!previewUrl}
            className="flex-1 flex items-center justify-center space-x-2"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open Live Preview</span>
          </Button>
          
          <Button
            variant="outline"
            onClick={onReset}
            className="flex items-center space-x-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Generate New App</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ResultsPanel;
