export class MonthAndDate {
    // 1-12
    month: number;

    // must be consistent with the month
    date: number;
}

class CalendarDateRange {
    startDateInclusive: MonthAndDate;

    endDateExclusive: MonthAndDate;

    // validate invariants
}

/**
 * This aggregate root is not event sourced. We don't need an audit log for
 * recommendations.
 */
export class Recommendation {
    id: string;

    // targetAudiences?
    targetAudiences: [];

    dateRange?: CalendarDateRange;
}
