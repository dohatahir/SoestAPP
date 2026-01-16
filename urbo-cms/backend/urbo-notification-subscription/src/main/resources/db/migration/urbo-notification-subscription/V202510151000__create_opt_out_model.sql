CREATE TABLE notification_opt_out (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    created_at TIMESTAMP NOT NULL,
    notification_type text not null,
    UNIQUE (user_id, notification_type)
);

CREATE INDEX idx_notification_opt_out_user_id ON notification_opt_out(user_id);
