import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-vote-yea text-2xl text-primary-foreground"></i>
            </div>
            <h1 className="text-2xl font-semibold text-foreground">Nigeria E-Voting System</h1>
            <p className="text-muted-foreground mt-2">Secure Blockchain Election Management</p>
          </div>
          
          <div className="space-y-4">
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="w-full bg-primary text-primary-foreground py-3 rounded-md hover:bg-primary/90 transition-colors font-medium"
              data-testid="button-admin-login"
            >
              Admin Login
            </Button>
            
            <Button 
              onClick={() => window.location.href = '/vote'}
              variant="outline"
              className="w-full py-3 rounded-md transition-colors font-medium"
              data-testid="button-voter-portal"
            >
              Voter Portal
            </Button>
          </div>
          
          <div className="mt-6 pt-6 border-t border-border">
            <div className="text-xs text-muted-foreground text-center">
              <p>Secured by Blockchain Technology</p>
              <p className="mt-1">© 2025 Independent National Electoral Commission</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
