-- Disposable local/CI assertion after rollback-only acceptance. No provider operation.
DO $$ BEGIN IF EXISTS(SELECT 1 FROM adiguncyberspace_private.account_worker_key) OR EXISTS(SELECT 1 FROM adiguncyberspace_private.guest_trials) THEN RAISE EXCEPTION 'Acceptance fixture failed to roll back'; END IF; END $$;
