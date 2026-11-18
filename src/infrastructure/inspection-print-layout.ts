import type { Feature } from 'write-excel-file/browser'
import { insertElementMarkupAccordingToOrderOfSiblings as insert } from 'write-excel-file/utility'

/** OOXML print settings unavailable in the writer's small public SheetOptions. */
export function inspectionPrintLayout(): Feature<File | Blob | ArrayBuffer> {
  const order = ['sheetPr','dimension','sheetViews','sheetFormatPr','cols','sheetData','sheetCalcPr','sheetProtection','protectedRanges','scenarios','autoFilter','sortState','dataConsolidate','customSheetViews','mergeCells','phoneticPr','conditionalFormatting','dataValidations','hyperlinks','printOptions','pageMargins','pageSetup','headerFooter','rowBreaks','colBreaks','customProperties','cellWatches','ignoredErrors','smartTags','drawing','legacyDrawing','legacyDrawingHF','picture','oleObjects','controls','webPublishItems','tableParts','extLst']
  return { files: { transform: {
    'xl/worksheets/sheet{id}.xml': { transform(xml) {
      const elements = [
        '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>',
        '<printOptions horizontalCentered="1"/>',
        '<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>',
        '<pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/>',
      ]
      for (const element of elements) xml = insert(xml, element, order, 'worksheet')
      return xml
    } },
  } } }
}
