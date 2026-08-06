def validate_mission(
    payload_mass: float,
    estimated_cost: int,
    budget: int,
):

    errors = []

    if payload_mass <= 0:
        errors.append("Payload mass must be greater than zero.")

    if budget <= 0:
        errors.append("Budget must be greater than zero.")

    if estimated_cost > budget:
        errors.append(
            f"Estimated mission cost (${estimated_cost:,}) exceeds available budget (${budget:,})."
        )

    return errors