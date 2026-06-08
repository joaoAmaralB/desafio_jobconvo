import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { cn } from "@/lib/utils"
import type { MouseEvent } from "react"

export type PaginationInfo = {
  page: number
  page_size: number
  total_items: number
}

type PaginationControlsProps = {
  pagination: PaginationInfo
  onPageChange: (page: number) => void
  className?: string
}

export function PaginationControls({
  pagination,
  onPageChange,
  className,
}: PaginationControlsProps) {
  const totalPages = Math.max(
    1,
    Math.ceil(pagination.total_items / pagination.page_size)
  )
  const hasPreviousPage = pagination.page > 1
  const hasNextPage = pagination.page < totalPages

  const getPageNumbers = () => {
    const pages = new Set<number>([1, totalPages, pagination.page])

    if (pagination.page > 1) {
      pages.add(pagination.page - 1)
    }

    if (pagination.page < totalPages) {
      pages.add(pagination.page + 1)
    }

    return Array.from(pages)
      .filter((page) => page >= 1 && page <= totalPages)
      .sort((a, b) => a - b)
  }

  const handlePageClick = (
    event: MouseEvent<HTMLAnchorElement>,
    page: number
  ) => {
    event.preventDefault()

    if (page !== pagination.page && page >= 1 && page <= totalPages) {
      onPageChange(page)
    }
  }

  return (
    <Pagination className={cn("mt-4", className)}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            text="Anterior"
            aria-disabled={!hasPreviousPage}
            className={cn(!hasPreviousPage && "pointer-events-none opacity-50")}
            onClick={(event) => handlePageClick(event, pagination.page - 1)}
          />
        </PaginationItem>

        {getPageNumbers().map((page) => (
          <PaginationItem key={page}>
            <PaginationLink
              href="#"
              isActive={page === pagination.page}
              onClick={(event) => handlePageClick(event, page)}
            >
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}

        <PaginationItem>
          <PaginationNext
            href="#"
            text="Próxima"
            aria-disabled={!hasNextPage}
            className={cn(!hasNextPage && "pointer-events-none opacity-50")}
            onClick={(event) => handlePageClick(event, pagination.page + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
