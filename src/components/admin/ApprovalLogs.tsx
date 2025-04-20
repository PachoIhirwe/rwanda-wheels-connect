
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ApprovalLog {
  id: string;
  entity_type: string;
  entity_id: string;
  action: string;
  note: string | null;
  created_at: string;
  admin_id: string;
}

const ApprovalLogs = () => {
  const [logs, setLogs] = useState<ApprovalLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const { data, error } = await supabase
          .from('approval_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50);

        if (error) throw error;
        setLogs(data || []);
      } catch (error) {
        console.error('Error fetching approval logs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLogs();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!logs.length) {
    return (
      <Alert>
        <AlertDescription>No approval logs found.</AlertDescription>
      </Alert>
    );
  }

  return (
    <Table>
      <TableCaption>Recent approval actions</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Type</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>Note</TableHead>
          <TableHead>Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.map((log) => (
          <TableRow key={log.id}>
            <TableCell className="font-medium capitalize">
              {log.entity_type}
            </TableCell>
            <TableCell>
              <span className="flex items-center gap-2">
                {log.action === 'approved' ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-500" />
                )}
                {log.action}
              </span>
            </TableCell>
            <TableCell>{log.note || '-'}</TableCell>
            <TableCell>
              {new Date(log.created_at).toLocaleString()}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default ApprovalLogs;
