describe(`Recommendation Engine`, () => {
    /**
     * TODO We have to decide how recommendations interact with Access Control List
     * based read permissions. Options:
     * 1. Only public resources can be recommended. Unpublished resources are filtered
     * out automatically. (this is probably the easiest)
     *
     * 2. Private resources are returned in recommendations based on the ACL.
     * This requires more comprehensive test coverage.
     */
    describe(`by feature date`, () => {
        describe(`when there are no recommendations`, () => {
            it.todo(`should return an empty list of recommendations`);
        });

        /**
         * Be sure to add recommendations where
         * - the target date is the start of the range
         * - the target date is one before the end of the range (exclusive)
         * - the target date is in the middle of the range
         * - the target date is the only one in the range
         * - the target date does not match a full range
         * - the target date does not match a 1 day range
         */
        describe(`when there is one recommendation for the given date`, () => {
            it.todo(`should return the expected recommendation`);
        });

        describe(`when there are recommendations for some resource types but not others`, () => {
            it.todo(`should return the expected recommendation`);
        });

        describe(`when there are recommendations for every resource type`, () => {
            it.todo(`should return all recommendations`);
        });
    });

    describe(`by target audience`, () => {
        describe(`when the target audience is not one of the allowed options`, () => {
            it.todo(`should return the expected bad user input error`);
        });

        describe(`when the target audience has a known value`, () => {
            describe(`when there are no recommendations for the target audience`, () => {
                it.todo(`should return the expected recommendations`);
            });

            describe(`when there are recommendations for only one resource type`, () => {
                it.todo(`should return the expected recommendations`);
            });

            describe(`when there are recommendations for some resource types but not others`, () => {
                it.todo(`should return the expected recommendations`);
            });

            describe(`when there are recommendations for every resource type`, () => {
                it.todo(`should return the expected recommendations`);
            });
        });
    });
});
