import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  RotateCcw, 
  Lightbulb, 
  Sparkles,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

// Form validation schema
const requirementsSchema = z.object({
  requirements: z
    .string()
    .min(10, 'Requirements must be at least 10 characters long')
    .max(5000, 'Requirements must be less than 5000 characters')
    .refine(
      (val) => val.trim().length >= 10,
      'Requirements cannot be empty or just whitespace'
    )
});

// Example requirements for inspiration
const exampleRequirements = [
  {
    title: "Task Management App",
    description: "A simple todo application with user authentication",
    requirements: "Create a task management application where users can register, login, create tasks, mark them as complete, and organize them into categories. Include a dashboard showing task statistics and a calendar view for due dates."
  },
  {
    title: "E-commerce Store",
    description: "Online store with product catalog and shopping cart",
    requirements: "Build an e-commerce platform with product listings, search functionality, shopping cart, user accounts, order management, and payment integration. Include an admin panel for managing products and orders."
  },
  {
    title: "Blog Platform",
    description: "Content management system for blogging",
    requirements: "Develop a blogging platform where users can create accounts, write and publish blog posts, add tags and categories, comment on posts, and follow other authors. Include a rich text editor and image upload functionality."
  },
  {
    title: "Real Estate Listings",
    description: "Property search and listing platform",
    requirements: "Create a real estate platform where agents can list properties with photos, descriptions, and pricing. Users can search properties by location, price range, and features. Include map integration and contact forms for inquiries."
  }
];

const RequirementsForm = ({ onSubmit, onReset, isGenerating, isCompleted, error }) => {
  const [selectedExample, setSelectedExample] = useState(null);
  
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    setValue,
    watch,
    reset
  } = useForm({
    resolver: zodResolver(requirementsSchema),
    mode: 'onChange'
  });

  const requirements = watch('requirements', '');
  const wordCount = requirements.trim().split(/\s+/).filter(word => word.length > 0).length;
  const charCount = requirements.length;

  const handleFormSubmit = (data) => {
    if (!isValid) {
      toast.error('Please fix the form errors before submitting');
      return;
    }

    onSubmit(data.requirements);
    toast.success('Code generation started!');
  };

  const handleReset = () => {
    reset();
    setSelectedExample(null);
    onReset();
    toast.info('Form reset');
  };

  const handleExampleSelect = (example) => {
    setValue('requirements', example.requirements);
    setSelectedExample(example);
    toast.success(`Loaded example: ${example.title}`);
  };

  const getStatusColor = () => {
    if (error) return 'text-destructive';
    if (isCompleted) return 'text-green-600';
    if (isGenerating) return 'text-blue-600';
    return 'text-muted-foreground';
  };

  const getStatusIcon = () => {
    if (error) return AlertCircle;
    if (isCompleted) return CheckCircle2;
    if (isGenerating) return Sparkles;
    return null;
  };

  const StatusIcon = getStatusIcon();

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Lightbulb className="w-5 h-5 text-primary" />
              <span>Describe Your Application</span>
            </CardTitle>
            <CardDescription>
              Tell us what you want to build and our AI agents will create it for you
            </CardDescription>
          </div>
          
          {/* Status Indicator */}
          {(isGenerating || isCompleted || error) && (
            <div className={`flex items-center space-x-2 ${getStatusColor()}`}>
              {StatusIcon && <StatusIcon className="w-4 h-4" />}
              <span className="text-sm font-medium">
                {error ? 'Error' : isCompleted ? 'Completed' : isGenerating ? 'Generating...' : ''}
              </span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        
        {/* Example Requirements */}
        <div>
          <Label className="text-sm font-medium mb-3 block">
            Quick Start Examples
          </Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {exampleRequirements.map((example, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  variant={selectedExample?.title === example.title ? "default" : "outline"}
                  className="w-full h-auto p-3 text-left justify-start"
                  onClick={() => handleExampleSelect(example)}
                  disabled={isGenerating}
                >
                  <div>
                    <div className="font-medium text-sm">{example.title}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {example.description}
                    </div>
                  </div>
                </Button>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Requirements Form */}
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="requirements" className="text-sm font-medium">
              Application Requirements
            </Label>
            <Textarea
              id="requirements"
              placeholder="Describe your application in detail. Include features, user interface elements, data models, and any specific requirements..."
              className="mt-2 min-h-[120px] resize-none"
              {...register('requirements')}
              disabled={isGenerating}
            />
            
            {/* Character/Word Count */}
            <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
              <div>
                {wordCount} words • {charCount}/5000 characters
              </div>
              <div className="flex space-x-2">
                {charCount >= 10 && (
                  <Badge variant="outline" className="text-xs">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Valid length
                  </Badge>
                )}
              </div>
            </div>
            
            {/* Error Message */}
            {errors.requirements && (
              <p className="text-sm text-destructive mt-2 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.requirements.message}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="submit"
              disabled={!isValid || isGenerating || charCount < 10}
              className="flex-1 flex items-center justify-center space-x-2"
            >
              {isGenerating ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Generating Code...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Generate Application</span>
                </>
              )}
            </Button>
            
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={isGenerating}
              className="flex items-center space-x-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </Button>
          </div>
        </form>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-destructive/10 border border-destructive/20 rounded-lg p-4"
          >
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-destructive mt-0.5" />
              <div>
                <h4 className="font-medium text-destructive">Generation Error</h4>
                <p className="text-sm text-destructive/80 mt-1">{error}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tips */}
        <div className="bg-muted/50 rounded-lg p-4">
          <h4 className="font-medium text-sm mb-2 flex items-center">
            <Lightbulb className="w-4 h-4 mr-2 text-primary" />
            Tips for Better Results
          </h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Be specific about features and functionality</li>
            <li>• Mention user interface elements you need</li>
            <li>• Include data models and relationships</li>
            <li>• Specify any integrations or special requirements</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default RequirementsForm;
