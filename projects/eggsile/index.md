---
layout: page
title: Eggsile
permalink: /projects/eggsile/
---

## My contributions to Eggsile!

<div class="separator"></div>

<div class="video-embed">
  <iframe
    src="https://www.youtube.com/embed/d3kpZYnNpOQ"
    title="Eggsile trailer"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    allowfullscreen
    loading="lazy"></iframe>
</div>

<div class="split" markdown="1">
<div markdown="1">

I was a programmer during Eggsile, and I was responsible for 1 main, crucial mechanic in our game, The Throw/pickup/catch egg mechanic.

During Eggsile, I was responsible for implementing a core gameplay mechanic: the throw, pickup, and catch egg mechanic. This mechanic played a crucial role in the overall gameplay experience and required careful planning, implementation, and debugging.

</div>
{% include figure.html src="/assets/images/projects/eggsile/esscreenshot1.jpg" alt="Eggsile screenshot 1" %}
</div>

<div class="separator"></div>

### The throw/pickup/catch mechanic

Developing the throw/pickup/catch mechanic posed several challenges. Before I could begin working on the mechanic itself, I had to wait for the player movement system and input handling to be completed. This was handled by my teammate Doruk. Once that was in place, I could start developing my script, ensuring that it seamlessly integrated with the existing player movement system. (image below)

| Action | PS controller | Xbox controller |
|---|---|---|
| Pick up the egg | Square | X |
| Prepare to throw | Triangle | Y |
| Increase the throw distance | Hold RT | Hold RT |
| Decrease the throw distance | Hold LT | Hold LT |
| Drop the egg without throwing | Square | X |

- A visual indicator (a trajectory line) helps the player predict the landing point of the egg before throwing.

- If the player wishes to cancel the throw, they can hold LT to bring the trajectory back to its starting position, allowing them to move again.

- If another player is in range when the egg is thrown, they will automatically catch it.

### The trajectory line

To achieve this (the trajectory line), I made use of Unity's Line Renderer component. The trajectory indicator is represented as a line drawn from the player towards the target landing position. Additionally, I included a circle indicator at the end of the trajectory to visually represent where the egg would land.

<div class="gallery fit">
{% include figure.html src="/assets/images/projects/eggsile/eggsileImage-000.jpg" caption="Player trajectory line" %}
{% include figure.html src="/assets/images/projects/eggsile/eggsileImage-001.jpg" caption="Trajectory" %}
</div>

The circle is made up of an empty game object with a sprite renderer displaying the sprite/circle.

<details markdown="1">
<summary>The Update Trajectory method</summary>

In the script, the Update Trajectory method handles the trajectory line and that the circle stays on top of any collision layers that the user can choose in the script on the player

```csharp
private void UpdateTrajectory()
{
    if (objectInHand == null) return;

    Rigidbody rb = objectInHand.GetComponent<Rigidbody>();
    float objectMass = rb != null ? rb.mass : 1f; // Default to 1 if no Rigidbody

    Vector3 startPosition = handTransform.position;
    Vector3 startVelocity = ((handTransform.forward * throwForwardForce) + (Vector3.up * throwUpwardForce)) /
                            objectMass;

    trajectoryLine.positionCount = trajectoryPoints;
    Vector3 lastPosition = startPosition;
    bool hitDetected = false;
    Vector3 finalPosition = lastPosition;

    trajectoryLine.positionCount = trajectoryPoints;

    for (int i = 0; i < trajectoryPoints; i++)
    {
        float time = i * timeStep;
        Vector3 position = startPosition + startVelocity * time +
                           (Physics.gravity * (0.5f * time * time * objectMass));

        if (!hitDetected)
        {
            if (Physics.Raycast(lastPosition, position - lastPosition,
            out RaycastHit hit, Vector3.Distance(lastPosition, position), trajectoryCollisionLayers))
            {
                position = hit.point;
                finalPosition = hit.point + Vector3.up * 0.2f;
                hitDetected = true;
            }
        }

        trajectoryLine.SetPosition(i, position);
        lastPosition = position;
    }

    if (trajectoryEndMarker != null)
    {
        trajectoryEndMarker.transform.position = finalPosition;
    }
}
```

</details>

<details markdown="1">
<summary>The trajectory end marker</summary>

<div class="split" markdown="1">
<div markdown="1">

With this the circle always stays on top of any of the layers the user chooses, like in the image shown above.

One issue with this method is that if no valid collision layer is detected, the indicator defaults to the player’s position. This is an issue that could be improved by either making the indicator disappear or displaying a warning indicator that the egg will fall into an invalid area (such as water or a void) and die.

</div>
{% include figure.html src="/assets/images/projects/eggsile/eggsileImage-003.jpg" caption="Trajectory end marker" %}
</div>

</details>

### Catching the egg

When the egg is thrown and, in the air, another player can catch the egg. This player doesn’t have to press any button to catch the egg, the egg will be caught automatically. And the other player can press the same buttons to throw the egg again with the same charge and landing indicators.

### Difficulties

There were sure some difficulties while trying to create all these things in the mechanic.

<details markdown="1">
<summary>Forces, gravity and naming conventions</summary>

- Initially, I struggled with applying forces and gravity correctly to ensure the egg behaved naturally when thrown. After researching Unity’s Rigidbody physics and experimenting with different values for force and mass, I was able to make a realistic throw.

- We established naming conventions early in the project, but as multiple programmers worked on the same files, it became increasingly difficult to enforce these conventions. A solution for future projects would be to implement stricter code reviews.

```csharp
/* Put a code in a namespace for minimized risks of
   code errors. Example of namespace,
   namespace Script.Jamie { }
*/
namespace someName {
    /// <summary>
    /// Some Description of the class...
    /// </summary>
    public class SomeClass : MonoBehaviour {
        // Global datatype naming conventions...
        public Datatype SomeDatatype; // PascalCase
        private Datatype _someDatatype; // _camelCase

        /// <summary>
        /// Some Description of the method...
        /// </summary>
        void MethodName(){
            // Local datatype naming conventions...
            datatype someDatatype;

            // Explain what code does...
            if(something == something){

            } else {

            }
        }
    }
}
```

While we/I made an effort to document our code, I believe that I could have done a better job in adding comments to clarify functionality for non-programmers (such as designers). Improving this in future projects would help make debugging and collaboration easier.

</details>

<details markdown="1">
<summary>Communication in the group</summary>

A good thing about us in the group is that I felt like we had very good communication between all of us, the programmers, designers (including XR) and artists.

Us programmers made sure the designers knew about what we were doing and when something is done instantly to make sure we get as much work and testing in as possible. I also made sure to ask others if they needed help with for example Perforce or anything in Unity. Thankfully we didn’t have that many major issues with perforce which was very fortunate.

We used Miro to brainstorm ideas which worked very well for our team. We also use Jira which also worked very well in our team and we made sure to create sprints to not overscope that much, I also made sure to update any tasks I was working on in Jira to make sure the designers knew what was finished or still worked on. We also had daily standup meetings on Discord to ensure everyone knew what was being worked on to minimize file conflicts. And since we had our artists in Karlstad these meetings were very important to have.

</details>

<div class="separator"></div>

### Retrospective

<details markdown="1">
<summary>Retrospective, what I learned from this project</summary>

Reflecting on this project, I gained a lot of experience in physics-based interactions, and team collaboration. Another very important thing that I learned is very important is that breaking tasks into smaller milestones made development more manageable and helped avoid last-minute stress. This includes the sprints we made on Jira, it was good and easy to follow to avoid being stressed and to avoid overworking. I will definitely use Jira in the future since it helped me plan my development in the project.

If I had provided more documentation/comments or in-person explanations of how my script or code or parts of it worked, it would have made it easier for designers to interact with my system.

Things that I would like to improve in the future.

- Now that I have created this script I will make sure to keep in mind that the indicator system should warn the player if the player tries to throw the egg in an invalid area (non collision layers)

- I would like to refine the catching system to make it more dynamic, possibly by allowing for skill-based catching instead of automatic catches. This would of course only apply for other games due to the automatic catching system being thought up and developed specifically for this game.

Overall I am proud of the things I made in Eggsile. Implementing and creating the throw/pickup/catch mechanic was a challenging but rewarding experience that helped me grow as a game programmer.

I worked closely with my lovely team to ensure smooth integration, tackled difficult technical challenges, and learned valuable lessons about planning, documentation, and collaboration. I will carry these things I learned to the future and the upcoming game projects!!

</details>

-Jamie

<div class="separator"></div>

Check out Eggsile here:
[Eggsile on Itch](https://futuregames.itch.io/eggsile)
