import React, { useState } from 'react';
import { X, Code2, Copy, Check, Terminal, HelpCircle, FileCode } from 'lucide-react';

interface VbaGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VbaGuideModal: React.FC<VbaGuideModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const vbaCode = `' ==============================================================
' KARNATAKA RTO AGENT & TRACTOR SHOWROOM ERP AUTOMATION
' MODULE: Module1_KarnatakaRtoAutomation
' ==============================================================

Option Explicit

' 1. AUTOMATIC CLIENT ID GENERATOR (e.g. KA-CL-001, KA-CL-002...)
Public Function GenerateNextClientID() As String
    Dim ws As Worksheet
    Dim lastRow As Long, i As Long
    Dim maxId As Long, currentId As Long
    Dim cellText As String
    
    Set ws = ThisWorkbook.Sheets("CLIENT_REGISTRATION")
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    maxId = 0
    
    For i = 4 To lastRow
        cellText = Trim(CStr(ws.Cells(i, 1).Value))
        If InStr(1, cellText, "KA-CL-", vbTextCompare) > 0 Then
            currentId = Val(Mid(cellText, 7))
            If currentId > maxId Then maxId = currentId
        End If
    Next i
    
    GenerateNextClientID = "KA-CL-" & Format(maxId + 1, "000")
End Function

' 2. SAVE ENTRY BUTTON MACRO (WITH DUPLICATE VALIDATION)
Public Sub SaveClientEntry()
    Dim ws As Worksheet
    Dim lastRow As Long, i As Long
    Dim newID As String, cName As String, cMobile As String
    Dim cDistrict As String, cAadhaar As String, cVehicle As String
    Dim cChassis As String, cWorkDesc As String
    
    Set ws = ThisWorkbook.Sheets("CLIENT_REGISTRATION")
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row + 1
    
    ' User Inputs
    cName = Trim(InputBox("Enter Client Full Name:", "Karnataka RTO - New Registration"))
    If cName = "" Then Exit Sub
    
    cMobile = Trim(InputBox("Enter 10-Digit Mobile Number:", "Client Mobile Number"))
    If cMobile = "" Then Exit Sub
    
    ' DUPLICATE VALIDATION CHECK
    For i = 4 To lastRow - 1
        If Trim(CStr(ws.Cells(i, 3).Value)) = cMobile Then
            MsgBox "DUPLICATE BLOCKED: Mobile number " & cMobile & " is already registered for client: " & ws.Cells(i, 2).Value & " (" & ws.Cells(i, 1).Value & ")", vbCritical, "Duplicate Record Detected"
            Exit Sub
        End If
    Next i
    
    cVehicle = UCase(Trim(InputBox("Enter Vehicle Registration Number (e.g. KA-22-T-4521):", "Vehicle Reg Number")))
    If cVehicle = "" Then Exit Sub
    
    ' Check duplicate vehicle
    For i = 4 To lastRow - 1
        If UCase(Trim(CStr(ws.Cells(i, 7).Value))) = cVehicle Then
            MsgBox "DUPLICATE BLOCKED: Vehicle " & cVehicle & " is already recorded for client: " & ws.Cells(i, 2).Value, vbCritical, "Duplicate Vehicle"
            Exit Sub
        End If
    Next i
    
    cDistrict = Trim(InputBox("Enter District (e.g. Belagavi, Mandya, Bengaluru, Shivamogga):", "Karnataka District", "Belagavi"))
    cAadhaar = Trim(InputBox("Enter Aadhaar Number (12 digits):", "Aadhaar Card"))
    cChassis = UCase(Trim(InputBox("Enter Chassis Number:", "Chassis Number")))
    cWorkDesc = Trim(InputBox("Enter Work Description (e.g. RC Transfer / HP Cancel / Fitness FC):", "Work Description", "RC Transfer"))
    
    ' Generate ID
    newID = GenerateNextClientID()
    
    ' Write row into CLIENT_REGISTRATION table
    ws.Cells(lastRow, 1).Value = newID
    ws.Cells(lastRow, 2).Value = cName
    ws.Cells(lastRow, 3).Value = cMobile
    ws.Cells(lastRow, 5).Value = cDistrict
    ws.Cells(lastRow, 6).Value = cAadhaar
    ws.Cells(lastRow, 7).Value = cVehicle
    ws.Cells(lastRow, 8).Value = "Tractor"
    ws.Cells(lastRow, 9).Value = cChassis
    ws.Cells(lastRow, 10).Value = "Valid"
    ws.Cells(lastRow, 11).Value = "Active"
    ws.Cells(lastRow, 12).Value = cWorkDesc
    ws.Cells(lastRow, 13).Value = Date
    ws.Cells(lastRow, 14).Value = "New"
    
    ' Confirmation
    MsgBox "CLIENT SAVED SUCCESSFULLY!" & vbCrLf & _
           "Assigned Client ID: " & newID & vbCrLf & _
           "Client Name: " & cName & vbCrLf & _
           "Vehicle No: " & cVehicle, vbInformation, "Record Saved"
           
    ' Switch to sheet and highlight
    ws.Activate
    ws.Rows(lastRow).Select
End Sub

' 3. SEARCH CLIENT BUTTON MACRO
Public Sub SearchClientRecord()
    Dim ws As Worksheet
    Dim lastRow As Long, i As Long
    Dim query As String
    Dim found As Boolean
    
    query = Trim(InputBox("Enter Client Name, Mobile Number, or Vehicle Number to find:", "Search RTO Database"))
    If query = "" Then Exit Sub
    
    Set ws = ThisWorkbook.Sheets("CLIENT_REGISTRATION")
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    found = False
    
    For i = 4 To lastRow
        If InStr(1, CStr(ws.Cells(i, 1).Value), query, vbTextCompare) > 0 Or _
           InStr(1, CStr(ws.Cells(i, 2).Value), query, vbTextCompare) > 0 Or _
           InStr(1, CStr(ws.Cells(i, 3).Value), query, vbTextCompare) > 0 Or _
           InStr(1, CStr(ws.Cells(i, 7).Value), query, vbTextCompare) > 0 Then
            
            ws.Activate
            ws.Rows(i).Select
            MsgBox "CLIENT RECORD FOUND!" & vbCrLf & _
                   "ID: " & ws.Cells(i, 1).Value & vbCrLf & _
                   "Name: " & ws.Cells(i, 2).Value & vbCrLf & _
                   "Mobile: " & ws.Cells(i, 3).Value & vbCrLf & _
                   "Vehicle: " & ws.Cells(i, 7).Value & vbCrLf & _
                   "Service: " & ws.Cells(i, 12).Value & vbCrLf & _
                   "Status: " & ws.Cells(i, 14).Value, vbInformation, "Search Match"
            found = True
            Exit Sub
        End If
    Next i
    
    If Not found Then
        MsgBox "No client record matched your search query: '" & query & "'", vbExclamation, "No Results Found"
    End If
End Sub
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(vbaCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="bg-slate-900 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">
                VBA MACRO SETUP & CODE GUIDE (.xlsm)
              </h3>
              <p className="text-xs text-indigo-200">
                Turn your downloaded Excel file into an interactive macro-enabled desktop system
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-5">
          {/* Instructions Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-900 space-y-2">
            <h4 className="font-bold text-sm text-blue-950 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-blue-600" />
              How to Enable VBA Macros in Microsoft Excel on your Laptop:
            </h4>
            <ol className="list-decimal pl-5 space-y-1.5 text-blue-800">
              <li>
                <strong>Step 1:</strong> Download the workbook using the <strong>"Download .xlsx"</strong> button in the top menu.
              </li>
              <li>
                <strong>Step 2:</strong> Open the file in Microsoft Excel. Press <strong>ALT + F11</strong> (or go to Developer tab &gt; Visual Basic).
              </li>
              <li>
                <strong>Step 3:</strong> In the VBA Editor menu, click <strong>Insert &gt; Module</strong>.
              </li>
              <li>
                <strong>Step 4:</strong> Click the <strong>"Copy VBA Code"</strong> button below and paste it into the empty module window.
              </li>
              <li>
                <strong>Step 5:</strong> Go to <strong>File &gt; Save As</strong> in Excel, and choose file type <strong>"Excel Macro-Enabled Workbook (*.xlsm)"</strong>.
              </li>
              <li>
                <strong>Step 6:</strong> On your Excel sheet, insert a shape/rectangle button, right-click it, select <strong>"Assign Macro"</strong>, and pick <code>SaveClientEntry</code> or <code>SearchClientRecord</code>.
              </li>
            </ol>
          </div>

          {/* Code Viewer with Copy Button */}
          <div className="relative rounded-xl border border-slate-300 bg-slate-900 overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800 border-b border-slate-700">
              <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-2">
                <FileCode className="w-4 h-4 text-indigo-400" />
                KarnatakaRtoAutomation.bas (VBA Code)
              </span>
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-md transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied to Clipboard!' : 'Copy VBA Code'}</span>
              </button>
            </div>
            <pre className="p-4 text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-72 leading-relaxed">
              {vbaCode}
            </pre>
          </div>

          <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-200">
            <strong>Note:</strong> The downloaded <code>.xlsx</code> file also has this complete documentation and code embedded directly inside its <strong>VBA_MACRO_SETUP</strong> tab, so you can access it offline on any computer even without internet.
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg cursor-pointer"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
