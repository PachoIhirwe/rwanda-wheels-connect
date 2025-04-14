
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check, Copy } from "lucide-react";

const Preview = () => {
  const [activeTab, setActiveTab] = useState<"main" | "admin">("main");
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleCopyFeedback = () => {
    setCopied(true);
    toast({
      title: "Feedback template copied!",
      description: "You can now paste it in your notes or documentation",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const feedbackTemplate = `
# App Review Feedback

## Main Website
- Home page: 
- Car listings: 
- User authentication: 
- List your car flow: 
- Mobile responsiveness: 

## Admin Dashboard
- Stats overview: 
- Car listings management: 
- Bookings management: 
- Fee settings: 
- Mobile responsiveness: 

## Overall
- Performance: 
- User experience: 
- Additional notes: 

`;

  const copyFeedbackTemplate = () => {
    navigator.clipboard.writeText(feedbackTemplate);
    handleCopyFeedback();
  };

  return (
    <div className="min-h-screen bg-muted/20 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" size="sm" onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Return to Home
          </Button>
          <h1 className="text-3xl font-bold">Rwanda Wheels Connect - Preview</h1>
        </div>

        <div className="bg-background rounded-lg border p-6 mb-8 shadow-sm">
          <h2 className="text-2xl font-semibold mb-4">Preview Instructions</h2>
          <p className="text-muted-foreground mb-4">
            Use this page to review both the main website and admin dashboard before publication.
            Navigate through both interfaces to ensure everything works correctly.
          </p>
          
          <div className="flex flex-col md:flex-row gap-4 my-6">
            <Button 
              size="lg" 
              onClick={() => navigate("/")}
              className="flex-1 text-lg py-6"
            >
              Visit Main Website
            </Button>
            <Button 
              size="lg" 
              onClick={() => navigate("/admin")}
              variant="outline"
              className="flex-1 text-lg py-6"
            >
              Visit Admin Dashboard
            </Button>
          </div>

          <div className="bg-muted p-4 rounded-md mt-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium">Review Feedback Template</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-2" 
                onClick={copyFeedbackTemplate}
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>
            <pre className="whitespace-pre-wrap text-sm bg-background p-4 rounded border overflow-auto max-h-[300px]">
              {feedbackTemplate}
            </pre>
          </div>
        </div>

        <div className="bg-background rounded-lg border shadow-sm overflow-hidden">
          <Tabs 
            defaultValue={activeTab} 
            onValueChange={(val) => setActiveTab(val as "main" | "admin")} 
            className="w-full"
          >
            <TabsList className="w-full justify-start border-b p-0 rounded-none bg-muted/50">
              <TabsTrigger value="main" className="flex-1 rounded-none py-3 data-[state=active]:bg-background">
                Main Website Preview
              </TabsTrigger>
              <TabsTrigger value="admin" className="flex-1 rounded-none py-3 data-[state=active]:bg-background">
                Admin Dashboard Preview
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="main" className="p-0 m-0">
              <iframe 
                src="/" 
                title="Main Website Preview" 
                className="w-full border-0 min-h-[600px] h-[70vh]"
              />
            </TabsContent>
            
            <TabsContent value="admin" className="p-0 m-0">
              <iframe 
                src="/admin" 
                title="Admin Dashboard Preview" 
                className="w-full border-0 min-h-[600px] h-[70vh]"
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Preview;
