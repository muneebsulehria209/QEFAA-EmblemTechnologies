import { MatPaginatorIntl } from '@angular/material/paginator';

export class CustomPaginator extends MatPaginatorIntl {

  override itemsPerPageLabel = 'Rows per page';

}