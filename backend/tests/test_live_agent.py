import json

from app.services.agent_service import ask_agent


def main():

    print("\n" + "=" * 65)
    print("WINTERSHIELD AI - LIVE AWS STRANDS AGENT")
    print("=" * 65)

    questions = [
        "What are the current environmental conditions in Vadodara?",
        "What is the best upcoming time for running in Vadodara?",
        "Compare Vadodara and Delhi for running in the next 24 hours."
    ]

    for index, question in enumerate(questions, start=1):

        print("\n" + "-" * 65)
        print(f"TEST {index}")
        print("-" * 65)

        print("\nQUESTION:", question)

        try:

            result = ask_agent(question)

            print("\nAGENT RESPONSE:")

            print(json.dumps(
                result,
                indent=4,
                ensure_ascii=False
            ))

        except Exception as error:

            print("\nERROR:", error)

    print("\nLive AWS Strands agent testing completed.")


if __name__ == "__main__":

    main()